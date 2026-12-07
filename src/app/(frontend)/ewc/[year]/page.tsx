import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Reveal } from '@/components/motion/Reveal'
import { Countdown } from '@/components/site/Countdown'
import { EditionStatus, ResultsTable, bestResult } from '@/components/site/EwcEdition'
import { JsonLd } from '@/components/seo/JsonLd'
import { Container } from '@/components/ui'
import {
  editionPrizeTotal,
  editionTopEights,
  getEventEditionByYear,
  getEventEditions,
  getPageIntros,
  getSiteSettings,
} from '@/lib/data'
import { SHOW_MONEY } from '@/lib/display'
import { formatDayRange, formatUsd } from '@/lib/format'
import { siteUrl } from '@/lib/urls'

export const revalidate = 3600
export const dynamicParams = true

type Params = { params: Promise<{ year: string }> }

const parseYear = (s: string) => (/^\d{4}$/.test(s) ? Number(s) : NaN)

export async function generateStaticParams() {
  const editions = await getEventEditions()
  return editions.map((e) => ({ year: String(e.year) }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { year } = await params
  const e = await getEventEditionByYear(parseYear(year))
  if (!e) return {}
  const title = `${e.shortTitle} in ${e.city}: results and line-up`
  const description = e.metaDescription ?? e.summary
  return {
    title,
    description,
    alternates: { canonical: `/ewc/${e.year}` },
    openGraph: { title, description, type: 'article', url: `/ewc/${e.year}` },
    twitter: { card: 'summary_large_image', title, description },
  }
}

export default async function EwcEditionPage({ params }: Params) {
  const { year } = await params
  const [e, all, intros, site] = await Promise.all([
    getEventEditionByYear(parseYear(year)),
    getEventEditions(),
    getPageIntros(),
    getSiteSettings(),
  ])
  if (!e) notFound()

  const best = bestResult(e)
  const prize = SHOW_MONEY ? editionPrizeTotal(e) : null
  const topEights = editionTopEights(e)
  const idx = all.findIndex((x) => x.year === e.year)
  const newer = idx > 0 ? all[idx - 1] : null
  const older = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : null
  const where = [e.venue, e.city, e.country].filter(Boolean).join(', ')
  const showCountdown = e.status === 'upcoming' && new Date(e.startDate).getTime() > Date.now()
  const archiveName = `${intros.ewc.title} archive`

  // "Where" leads on its own row; after it, an odd last fact spans both columns.
  const facts: Array<{ label: string; value: string }> = [
    { label: 'Where', value: where },
    { label: 'Dates', value: formatDayRange(e.startDate, e.endDate) },
    ...(SHOW_MONEY && e.prizePool ? [{ label: 'Event prize pool', value: e.prizePool }] : []),
    {
      label: 'Club Program',
      value: e.clubProgram ? (e.clubProgramNote ?? 'Selected') : 'Not in the program',
    },
  ]

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'SportsEvent',
              name: e.title,
              sport: 'Esports',
              startDate: e.startDate,
              endDate: e.endDate,
              eventStatus: 'https://schema.org/EventScheduled',
              eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
              location: {
                '@type': 'Place',
                name: e.venue ?? e.city,
                address: [e.city, e.country].filter(Boolean).join(', '),
              },
              description: e.summary,
              url: `${siteUrl}/ewc/${e.year}`,
              competitor: { '@type': 'SportsOrganization', name: site.schema.orgName },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: site.siteName, item: siteUrl },
                { '@type': 'ListItem', position: 2, name: archiveName, item: `${siteUrl}/ewc` },
                {
                  '@type': 'ListItem',
                  position: 3,
                  name: e.shortTitle,
                  item: `${siteUrl}/ewc/${e.year}`,
                },
              ],
            },
          ],
        }}
      />

      {/* HEADER: the year is the hero; facts sit beside it like a results card. */}
      <header className="relative overflow-hidden pt-32 sm:pt-40">
        <Container className="relative">
          <nav aria-label="Breadcrumb" className="text-sm text-bone-dim">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link
                  href="/ewc"
                  className="underline decoration-line underline-offset-4 hover:text-bone hover:decoration-accent"
                >
                  {archiveName}
                </Link>
              </li>
              <li aria-hidden className="text-faint">
                /
              </li>
              <li aria-current="page" className="text-bone">
                {e.year}
              </li>
            </ol>
          </nav>

          <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-end">
            <div className="min-w-0">
              <EditionStatus status={e.status} />
              <h1 className="display mt-4 text-[4.5rem] leading-[0.85] text-bone sm:text-[8.5rem]">
                {e.shortTitle}
              </h1>
              <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-bone-dim">
                {e.summary}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 rounded-2xl border border-line bg-raise/40 p-6">
              {facts.map((f, i) => (
                <div
                  key={f.label}
                  className={
                    i === 0 || (i === facts.length - 1 && (facts.length - 1) % 2 === 1)
                      ? 'col-span-2'
                      : undefined
                  }
                >
                  <dt className="text-xs text-faint">{f.label}</dt>
                  <dd className="mt-1 text-bone">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {showCountdown && (
            <div className="mt-12">
              <Countdown to={e.startDate} />
            </div>
          )}
        </Container>
      </header>

      <Container className="pb-32">
        {/* KEY NUMBERS */}
        {(best || e.clubPoints != null || prize != null || !SHOW_MONEY) && (
          <Reveal>
            <dl className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
              {best && (
                <div className="bg-ink p-6 sm:p-8">
                  <dt className="text-sm text-bone-dim">Best finish</dt>
                  <dd className="display mt-2 text-4xl text-bone sm:text-5xl">{best.placement}</dd>
                  <dd className="mt-2 text-sm text-bone-dim">
                    {best.player ? `${best.player}, ${best.game}` : best.game}
                  </dd>
                </div>
              )}
              {e.clubPoints != null && (
                <div className="bg-ink p-6 sm:p-8">
                  <dt className="text-sm text-bone-dim">Club Championship points</dt>
                  <dd className="display mt-2 text-4xl tabular-nums text-bone sm:text-5xl">
                    {e.clubPoints}
                  </dd>
                </div>
              )}
              {prize != null && (
                <div className="bg-ink p-6 sm:p-8">
                  <dt className="text-sm text-bone-dim">Prize money won by our players</dt>
                  <dd className="display mt-2 text-4xl tabular-nums text-bone sm:text-5xl">
                    {formatUsd(prize)}
                  </dd>
                </div>
              )}
              {!SHOW_MONEY && (
                <div className="bg-ink p-6 sm:p-8">
                  <dt className="text-sm text-bone-dim">Top-8 finishes</dt>
                  <dd className="display mt-2 text-4xl tabular-nums text-bone sm:text-5xl">
                    {topEights}
                  </dd>
                </div>
              )}
            </dl>
          </Reveal>
        )}

        {/* RESULTS */}
        {e.results.length > 0 && (
          <section aria-labelledby="results" className="mt-20">
            <h2 id="results" className="display text-4xl text-bone sm:text-5xl">
              Results
            </h2>
            <p className="mt-3 max-w-2xl text-bone-dim">
              Every finish we have a record of, best first. Club points count towards the Club
              Championship.
            </p>
            <div className="mt-8">
              <ResultsTable results={e.results} />
            </div>
          </section>
        )}

        {/* LINE-UP */}
        {e.lineup.length > 0 && (
          <section aria-labelledby="lineup" className="mt-20">
            <h2 id="lineup" className="display text-4xl text-bone sm:text-5xl">
              Line-up
            </h2>
            <p className="mt-3 max-w-2xl text-bone-dim">
              {e.lineup.length} games had a team or player under the club that year.
            </p>
            <ul className="mt-8 flex flex-wrap gap-2">
              {e.lineup.map((l) => (
                <li
                  key={l.game}
                  className="rounded-full border border-line px-4 py-2 text-sm text-bone"
                >
                  {l.game}
                  {l.team && <span className="text-bone-dim"> as {l.team}</span>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* SOURCES */}
        {e.sources.length > 0 && (
          <section aria-labelledby="sources" className="mt-20 border-t border-line pt-8">
            <h2 id="sources" className="text-sm text-faint">
              Sources
            </h2>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {e.sources.map((s) => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-bone-dim underline decoration-line underline-offset-4 hover:text-bone hover:decoration-accent"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* PREVIOUS / NEXT EDITION */}
        {(older || newer) && (
          <nav aria-label="Other editions" className="mt-16 grid gap-4 sm:grid-cols-2">
            {older ? (
              <EditionLink edition={older} direction="Earlier" />
            ) : (
              <span className="hidden sm:block" />
            )}
            {newer && <EditionLink edition={newer} direction="Later" alignEnd />}
          </nav>
        )}
      </Container>
    </>
  )
}

function EditionLink({
  edition,
  direction,
  alignEnd,
}: {
  edition: { year: number; shortTitle: string; city: string }
  direction: string
  alignEnd?: boolean
}) {
  return (
    <Link
      href={`/ewc/${edition.year}`}
      className={`group rounded-2xl border border-line p-6 transition-colors hover:border-bone/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
        alignEnd ? 'sm:text-right' : ''
      }`}
    >
      <span className="text-sm text-faint">{direction}</span>
      <span className="display mt-1 block text-3xl text-bone transition-colors group-hover:text-accent">
        {edition.shortTitle}
      </span>
      <span className="text-sm text-bone-dim">{edition.city}</span>
    </Link>
  )
}
