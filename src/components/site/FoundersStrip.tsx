import Link from 'next/link'

import { Reveal } from '@/components/motion/Reveal'
import { Container, Initial, SectionHeading } from '@/components/ui'
import type { FounderView } from '@/lib/data'
import { playerHref } from '@/lib/urls'

const PLATFORM_LABEL: Record<string, string> = {
  X: 'X',
  INSTAGRAM: 'Instagram',
  LINKEDIN: 'LinkedIn',
  YOUTUBE: 'YouTube',
  WEBSITE: 'Website',
}

const urlOf = (v: unknown): string | null =>
  v && typeof v === 'object' ? ((v as { url?: string | null }).url ?? null) : null

// Portrait: the founder's own photo, else their member profile's avatar.
function portraitOf(f: FounderView): string | null {
  const member = f.member && typeof f.member === 'object' ? f.member : null
  return urlOf(f.photo) ?? urlOf(member?.avatar)
}

function profileSlug(f: FounderView): string | null {
  return f.member && typeof f.member === 'object' ? (f.member.slug ?? null) : null
}

// Only ever render web links as hrefs (the admin validates this too).
const safeHref = (url: string) => (/^https:\/\//i.test(url) ? url : null)

function FounderCard({ f }: { f: FounderView }) {
  const img = portraitOf(f)
  const slug = profileSlug(f)
  const socials = (f.socials ?? []).filter((s) => safeHref(s.url))

  return (
    <article className="grid h-full overflow-hidden rounded-3xl border border-line bg-raise/40 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="relative aspect-[4/3] overflow-hidden sm:aspect-auto sm:min-h-[27rem]">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={f.name} className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <Initial label={f.alias || f.name} accent="#1b6fff" className="absolute inset-0 text-[4rem]" />
        )}
        {/* Fade the portrait into the card on the text side. */}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent sm:bg-gradient-to-r sm:from-transparent sm:via-transparent sm:to-ink/60"
        />
        {f.alias && (
          <span
            aria-hidden
            className="display text-stroke pointer-events-none absolute bottom-3 left-3 select-none whitespace-nowrap text-6xl leading-none opacity-70 [writing-mode:vertical-rl] rotate-180 sm:text-7xl"
          >
            {f.alias}
          </span>
        )}
      </div>

      <div className="flex flex-col p-6 sm:p-8">
        <h3 className="display text-4xl leading-[0.9] text-bone sm:text-5xl">{f.name}</h3>
        <p className="mt-3 text-sm text-accent">{f.role}</p>
        {f.bio && <p className="mt-5 max-w-[62ch] text-[15px] leading-relaxed text-bone-dim">{f.bio}</p>}

        {(slug || socials.length > 0) && (
          <div className="mt-auto flex flex-wrap items-center gap-2 pt-8">
            {slug && (
              <Link
                href={playerHref(slug)}
                className="rounded-full bg-accent px-4 py-2 text-sm font-medium text-ink transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Open profile
              </Link>
            )}
            {socials.map((s, i) => (
              <a
                key={s.id ?? i}
                href={safeHref(s.url)!}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-line px-4 py-2 text-sm text-bone-dim transition-colors hover:border-bone/40 hover:text-bone focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {PLATFORM_LABEL[s.platform] ?? 'Link'}
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  )
}

/** The founder cards alone — the homepage pairs them with its own teaser heading. */
export function FoundersGrid({ founders }: { founders: FounderView[] }) {
  if (!founders.length) return null
  return (
    <Reveal>
      <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-2">
        {founders.map((f) => (
          // An odd card out at the end spans the row, so the grid never ends half-empty.
          <div key={f.id} className="lg:[&:last-child:nth-child(odd)]:col-span-2">
            <FounderCard f={f} />
          </div>
        ))}
      </div>
    </Reveal>
  )
}

export function FoundersStrip({
  founders,
  heading,
}: {
  founders: FounderView[]
  heading?: { kicker: string; title: string }
}) {
  if (!founders.length) return null

  return (
    <Container className="pt-28">
      <Reveal>
        <SectionHeading
          kicker={heading?.kicker ?? 'The architects'}
          title={heading?.title ?? 'Founders and leadership'}
          index="The team"
        />
      </Reveal>
      <FoundersGrid founders={founders} />
    </Container>
  )
}
