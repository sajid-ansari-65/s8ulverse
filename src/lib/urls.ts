// Public URL helpers, including per-player hosts.
//
// NEXT_PUBLIC_PLAYER_SUBDOMAINS decides which members get their own host:
//   "true"               → every member
//   "thug,mortal,mamba"  → only these slugs; everyone else stays on /players/<slug>
//   "false" / unset      → nobody
// src/middleware.ts does the routing; everything here only BUILDS URLs, so it is
// safe to import from server components, client components and middleware.
//
// The host shape follows the main site's domain:
//   custom domain   example.com         → mortal.example.com
//                   (needs Vercel nameservers + a *.example.com project domain)
//   Vercel domain   s8ulverse.vercel.app  → mortal-s8ulverse.vercel.app
//                   The *.vercel.app certificate covers one label only, so
//                   mortal.s8ulverse.vercel.app can never load. A hyphenated name
//                   stays one label. There is no wildcard on vercel.app: add each
//                   player host to the project (Settings → Domains), which is why
//                   a slug list beats "true" there.

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '')

const site = new URL(siteUrl)

/** The bare host players hang off: "example.com" (www stripped), "localhost:3000" in dev. */
export const rootHost = site.host.toLowerCase().replace(/^www\./, '')

/** Vercel's shared domain: player hosts become "<slug>-<project>.vercel.app". */
const onVercelApp = rootHost.endsWith('.vercel.app')

/** A single DNS label: lowercase letters, digits, inner hyphens, at most 63 characters. */
export const DNS_LABEL = /^(?=.{1,63}$)[a-z0-9]+(?:-[a-z0-9]+)*$/

/**
 * Labels that can never be a player: infrastructure names, plus anything we may
 * want for the platform later. Member slugs are validated against this list.
 */
export const RESERVED_SUBDOMAINS: ReadonlySet<string> = new Set([
  'www', 'admin', 'api', 'app', 'assets', 'auth', 'blog', 'cdn', 'dashboard', 'dev',
  'docs', 'ftp', 'help', 'img', 'login', 'mail', 'media', 'news', 'shop', 'smtp',
  'staging', 'static', 'status', 'store', 'support', 'test',
])

const setting = (process.env.NEXT_PUBLIC_PLAYER_SUBDOMAINS ?? '').trim().toLowerCase()
const allPlayers = setting === 'true'
const listedPlayers: ReadonlySet<string> = new Set(
  allPlayers || setting === 'false'
    ? []
    : setting
        .split(',')
        .map((s) => s.trim())
        .filter((s) => DNS_LABEL.test(s) && !RESERVED_SUBDOMAINS.has(s)),
)

/** True when at least one member has their own host, so the middleware must run. */
export const playerSubdomainsOn = allPlayers || listedPlayers.size > 0

/** Whether this member's profile lives on its own host. */
export function hasPlayerHost(slug: string): boolean {
  return allPlayers || listedPlayers.has(slug)
}

/** "mortal.example.com", or "mortal-s8ulverse.vercel.app" on Vercel's domain. */
function playerHost(slug: string): string {
  return onVercelApp ? `${slug}-${rootHost}` : `${slug}.${rootHost}`
}

/** Absolute profile URL: the player's host when they have one, otherwise /players/<slug>. */
export function playerUrl(slug: string): string {
  return hasPlayerHost(slug) ? `${site.protocol}//${playerHost(slug)}` : `${siteUrl}/players/${slug}`
}

/** Profile link for <Link href>: relative unless the player has a host, so client navigation stays. */
export function playerHref(slug: string): string {
  return hasPlayerHost(slug) ? playerUrl(slug) : `/players/${slug}`
}

/**
 * Main-site link for <Link href>. A relative "/orgs" clicked on a player host
 * would stay on that host, so make it absolute. On the main site Next still
 * treats a same-origin absolute URL as a client navigation.
 */
export function siteHref(href: string): string {
  if (!playerSubdomainsOn || !href.startsWith('/') || href.startsWith('//')) return href
  return `${siteUrl}${href}`
}

/** The player slug a request host addresses, or null for the main site / anything else. */
export function subdomainOf(host: string): string | null {
  const h = host.toLowerCase()
  if (h === rootHost || h === `www.${rootHost}`) return null
  // "-s8ulverse.vercel.app" or ".example.com". Vercel preview URLs
  // (s8ulverse-git-main-team.vercel.app, s8ulverse-abc123-team.vercel.app) never end in
  // "-<root host>", so they fall through to the main site.
  const suffix = `${onVercelApp ? '-' : '.'}${rootHost}`
  if (!h.endsWith(suffix)) return null
  const label = h.slice(0, -suffix.length)
  if (!DNS_LABEL.test(label) || RESERVED_SUBDOMAINS.has(label)) return null
  return label
}
