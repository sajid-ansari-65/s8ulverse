import 'dotenv/config'
import { spawn, spawnSync } from 'child_process'
import fs from 'fs'
import path from 'path'

// Local database backups → db-backup/ (gitignored: dumps hold every row, including
// user emails and password hashes, so never commit or share them).
//
//   npm run backup                      → take one now (exit 1 on failure)
//   tsx src/backup.ts --label pre-x     → tag the file name
//   tsx src/backup.ts --soft --if-older-than 6h
//       → used by `predev`: skip if a recent dump exists, never fail the caller
//
// Restore into an EMPTY database (e.g. a fresh Supabase project). The dump
// carries `CREATE SCHEMA public`, which every Postgres already has, so filter
// that one entry out first or pg_restore reports an error:
//   pg_restore -l FILE | grep -v ' SCHEMA - public ' > /tmp/restore.list
//   pg_restore -L /tmp/restore.list --no-owner --no-privileges -d "$DIRECT_URL" FILE
// Don't restore over a database that already has the tables: back that one up
// first and restore into a fresh project instead.
//
// Credentials go to pg_dump through PG* environment variables, not argv, so the
// password never shows up in `ps` or shell history.

const DIR = path.join(process.cwd(), 'db-backup')
const PREFIX = 's8ulverse-'
const KEEP = Math.max(1, Number(process.env.BACKUP_KEEP) || 30)

const args = process.argv.slice(2)
const flag = (name: string) => args.includes(`--${name}`)
const option = (name: string) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args[i + 1] : undefined
}
const soft = flag('soft')

function fail(message: string): never {
  console[soft ? 'warn' : 'error'](`[backup] ${message}`)
  process.exit(soft ? 0 : 1)
}

// "6h" / "30m" / "2d" → milliseconds.
function parseAge(value: string | undefined): number | null {
  const m = value?.match(/^(\d+)([mhd])$/)
  if (!m) return null
  return Number(m[1]) * { m: 60_000, h: 3_600_000, d: 86_400_000 }[m[2] as 'm' | 'h' | 'd']
}

function existingDumps(): { file: string; mtime: number }[] {
  if (!fs.existsSync(DIR)) return []
  return fs
    .readdirSync(DIR)
    .filter((f) => f.startsWith(PREFIX) && f.endsWith('.dump'))
    .map((f) => ({ file: f, mtime: fs.statSync(path.join(DIR, f)).mtimeMs }))
    .sort((a, b) => b.mtime - a.mtime)
}

// Newest Homebrew pg_dump first (pg_dump must be >= the server's major version),
// then whatever is on PATH.
function findPgDump(): string | null {
  const candidates: string[] = []
  for (const root of ['/opt/homebrew/opt', '/usr/local/opt']) {
    if (!fs.existsSync(root)) continue
    const versions = fs
      .readdirSync(root)
      .map((d) => /^postgresql@(\d+)$/.exec(d))
      .filter((m): m is RegExpExecArray => Boolean(m))
      .sort((a, b) => Number(b[1]) - Number(a[1]))
    for (const m of versions) candidates.push(path.join(root, m[0], 'bin', 'pg_dump'))
  }
  candidates.push('pg_dump')
  for (const bin of candidates) {
    const probe = spawnSync(bin, ['--version'], { encoding: 'utf8' })
    if (probe.status === 0) return bin
  }
  return null
}

function stamp(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`
}

async function main() {
  const maxAge = parseAge(option('if-older-than'))
  const latest = existingDumps()[0]
  if (maxAge && latest && Date.now() - latest.mtime < maxAge) {
    console.log(`[backup] recent dump exists (${latest.file}), skipping`)
    return
  }

  // The session pooler (5432) or a direct connection. The transaction pooler
  // (6543) can't run pg_dump reliably, so it's only a last resort.
  const raw =
    process.env.DIRECT_URL || process.env.POSTGRES_URL_NON_POOLING || process.env.DATABASE_URL
  if (!raw) fail('no DIRECT_URL / DATABASE_URL in the environment (.env).')

  let url: URL
  try {
    url = new URL(raw)
  } catch {
    fail('the database URL in .env is not a valid URL.')
  }
  if (url.port === '6543') {
    console.warn('[backup] warning: using the transaction pooler (6543). Set DIRECT_URL (5432) for reliable dumps.')
  }

  const pgDump = findPgDump()
  if (!pgDump) fail('pg_dump not found. Install it with: brew install postgresql@17')

  fs.mkdirSync(DIR, { recursive: true })
  const label = option('label')?.replace(/[^a-z0-9-]/gi, '')
  const file = path.join(DIR, `${PREFIX}${stamp()}${label ? `-${label}` : ''}.dump`)
  const partial = `${file}.partial`

  const env = {
    ...process.env,
    PGHOST: url.hostname,
    PGPORT: url.port || '5432',
    PGUSER: decodeURIComponent(url.username),
    PGPASSWORD: decodeURIComponent(url.password),
    PGDATABASE: decodeURIComponent(url.pathname.replace(/^\//, '')) || 'postgres',
    PGSSLMODE: url.searchParams.get('sslmode') || 'require',
    PGCONNECT_TIMEOUT: '15',
  }

  console.log(`[backup] dumping ${env.PGDATABASE}@${env.PGHOST} → ${path.relative(process.cwd(), file)}`)
  const started = Date.now()

  // Custom format (-Fc): compressed, restorable table by table with pg_restore.
  // Only the public schema: that's where Payload keeps everything; Supabase's
  // own auth/storage schemas aren't ours to restore.
  const code: number = await new Promise((resolve) => {
    const child = spawn(
      pgDump,
      ['-Fc', '--no-owner', '--no-privileges', '--schema=public', '-f', partial],
      { env, stdio: ['ignore', 'inherit', 'pipe'] },
    )
    let stderr = ''
    child.stderr.on('data', (d) => (stderr += d))
    child.on('close', (c) => {
      if (c !== 0) {
        const hint = /server version/.test(stderr)
          ? ' (pg_dump is older than the server: brew install postgresql@<server major>)'
          : ''
        console.error(stderr.trim().split('\n').slice(-3).join('\n') + hint)
      }
      resolve(c ?? 1)
    })
    child.on('error', () => resolve(1))
  })

  if (code !== 0) {
    fs.rmSync(partial, { force: true })
    fail('pg_dump failed, no backup written.')
  }

  fs.renameSync(partial, file)
  const kb = Math.round(fs.statSync(file).size / 1024)
  console.log(`[backup] done: ${kb} KB in ${((Date.now() - started) / 1000).toFixed(1)}s`)

  // Retention: keep the newest KEEP dumps written by this script.
  for (const old of existingDumps().slice(KEEP)) {
    fs.rmSync(path.join(DIR, old.file), { force: true })
    console.log(`[backup] pruned ${old.file}`)
  }
}

main().catch((e) => fail(e instanceof Error ? e.message : String(e)))
