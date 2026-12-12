import Link from 'next/link'

import { Container, Initial } from '@/components/ui'
import type { SpotlightContent, SpotlightStage } from '@/lib/data'
import { kitVars, mediaUrl, orgKit } from '@/lib/types'
import { playerHref } from '@/lib/urls'

// The homepage band for one big moment (a final, a qualifier): the stage badge,
// the event, one action, and the lineup with their photos. Coloured by the
// chosen org's kit. Content comes from the Spotlight global; see getSpotlight().

const badge: Record<SpotlightStage, { label: string; dot: string; text: string }> = {
  live: { label: 'Live now', dot: 'bg-red-500 animate-livepulse', text: 'text-red-400' },
  upcoming: { label: 'Coming up', dot: 'bg-accent', text: 'text-accent' },
  result: { label: 'Final result', dot: 'bg-accent-metal', text: 'text-accent-metal' },
}

const isExternal = (href: string) => href.startsWith('https://')

export function SpotlightBand({ spot }: { spot: SpotlightContent }) {
  const kit = orgKit(spot.org)
  const b = badge[spot.stage]
  const lineup = spot.lineup.slice(0, 6)

  return (
    <section
      aria-labelledby="spotlight-title"
      style={kitVars(kit)}
      className="relative overflow-hidden border-y border-line bg-ink"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(70% 120% at 0% 0%, rgb(var(--kit-primary-rgb) / 0.28), transparent 60%), radial-gradient(50% 90% at 100% 100%, rgb(var(--kit-primary-rgb) / 0.14), transparent 65%)',
        }}
      />
      <div aria-hidden className="jersey-stripe pointer-events-none absolute inset-0 opacity-60" />
      <div aria-hidden className="grain pointer-events-none absolute inset-0" />

      <Container className="relative grid gap-12 py-14 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,620px)] lg:items-center lg:gap-16 lg:py-20">
        <div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-[0.2em]">
            <span className={`flex items-center gap-2 ${b.text}`}>
              <span aria-hidden className={`h-2 w-2 rounded-full ${b.dot}`} />
              {b.label}
            </span>
            {spot.eventName && <span className="text-bone">{spot.eventName}</span>}
            {spot.whenWhere && <span className="text-faint">{spot.whenWhere}</span>}
          </div>

          <h2
            id="spotlight-title"
            className="display mt-6 max-w-[15ch] text-balance text-5xl leading-[0.92] text-bone sm:text-7xl xl:text-8xl"
          >
            {spot.title}
          </h2>

          {spot.stage === 'result' && spot.result && (
            <p className="display mt-5 text-4xl leading-none text-accent-metal sm:text-5xl">{spot.result}</p>
          )}

          {spot.description && (
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-bone-dim">{spot.description}</p>
          )}

          {(spot.cta || spot.secondary) && (
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4 font-mono text-[11px] uppercase tracking-[0.2em]">
              {spot.cta && (
                <a
                  href={spot.cta.href}
                  {...(isExternal(spot.cta.href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="inline-flex items-center gap-3 rounded-full bg-accent px-6 py-3.5 text-ink transition-transform hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                  {spot.stage === 'live' && (
                    <svg aria-hidden viewBox="0 0 10 12" className="h-3 w-2.5 fill-current">
                      <path d="M0 0l10 6-10 6z" />
                    </svg>
                  )}
                  {spot.cta.label}
                  {isExternal(spot.cta.href) && <span className="sr-only">(opens in a new tab)</span>}
                </a>
              )}
              {spot.secondary && (
                <Link
                  href={spot.secondary.href}
                  className="group text-bone-dim transition-colors hover:text-bone focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                  {spot.secondary.label}{' '}
                  <span aria-hidden className="inline-block transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </Link>
              )}
            </div>
          )}
        </div>

        {lineup.length > 0 && (
          <ul
            aria-label="Lineup"
            className="grid gap-2 sm:gap-3"
            style={{ gridTemplateColumns: `repeat(${lineup.length}, minmax(0, 1fr))` }}
          >
            {lineup.map((m) => {
              const photo = mediaUrl(m.avatar)
              return (
                <li key={m.id}>
                  <Link
                    href={playerHref(m.slug)}
                    className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-raise ring-1 ring-line transition-[box-shadow] group-hover:ring-accent/60">
                      {photo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={photo}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                      ) : (
                        <Initial label={m.ign} accent={kit.primary} className="h-full w-full text-[10px] sm:text-sm" />
                      )}
                      <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/90 to-transparent" />
                    </div>
                    <p className="display mt-2.5 truncate text-sm text-bone sm:text-lg">{m.ign}</p>
                    {m.position && (
                      <p className="mt-0.5 truncate font-mono text-[9px] uppercase tracking-[0.06em] text-faint sm:text-[10px] sm:tracking-[0.16em]">
                        {m.position}
                      </p>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </Container>
    </section>
  )
}
