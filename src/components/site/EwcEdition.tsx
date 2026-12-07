import Link from 'next/link'

import {
  editionPrizeTotal,
  editionTopEights,
  type EditionResult,
  type EventEdition,
} from '@/lib/data'
import { SHOW_MONEY } from '@/lib/display'
import { formatDayRange, formatUsd } from '@/lib/format'
import { playerHref } from '@/lib/urls'

// Shared pieces of the /ewc archive and the homepage EWC teaser.

const cx = (...p: Array<string | false | null | undefined>) => p.filter(Boolean).join(' ')

const statusLabel: Record<EventEdition['status'], string> = {
  upcoming: 'Upcoming',
  live: 'Live now',
  completed: 'Completed',
}

export function EditionStatus({
  status,
  className,
}: {
  status: EventEdition['status']
  className?: string
}) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-2 text-sm',
        status === 'completed' ? 'text-faint' : 'text-bone',
        className,
      )}
    >
      <span
        aria-hidden
        className={cx(
          'h-1.5 w-1.5 rounded-full',
          status === 'live' && 'animate-livepulse bg-red-500',
          status === 'upcoming' && 'bg-accent',
          status === 'completed' && 'bg-faint',
        )}
      />
      {statusLabel[status]}
    </span>
  )
}

/** The edition's best finish, phrased for a headline: "Nihal Sarin, 5th–8th in Chess". */
export function bestResult(e: EventEdition): (EditionResult & { headline: string }) | null {
  const r = e.results.find((x) => x.rank != null)
  if (!r) return null
  const headline = r.player
    ? `${r.player}, ${r.placement} in ${r.game}`
    : `${r.placement} in ${r.game}`
  return { ...r, headline }
}

export function ResultsTable({ results }: { results: EditionResult[] }) {
  if (!results.length) return null
  const anyPrize = SHOW_MONEY && results.some((r) => r.prizeUsd != null)
  const anyPoints = results.some((r) => r.points != null)
  return (
    <div className="overflow-x-auto rounded-2xl border border-line">
      <table className="w-full min-w-[36rem] border-collapse text-left">
        <caption className="sr-only">Results by game</caption>
        <thead>
          <tr className="border-b border-line text-xs text-faint">
            <th scope="col" className="px-5 py-3 font-normal">
              Game
            </th>
            <th scope="col" className="px-5 py-3 font-normal">
              Player or team
            </th>
            <th scope="col" className="px-5 py-3 font-normal">
              Finish
            </th>
            {anyPrize && (
              <th scope="col" className="px-5 py-3 text-right font-normal">
                Prize
              </th>
            )}
            {anyPoints && (
              <th scope="col" className="px-5 py-3 text-right font-normal">
                Club points
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {results.map((r, i) => {
            const top = r.rank != null
            return (
              <tr key={i} className="border-b border-line last:border-b-0">
                <th scope="row" className="px-5 py-4 font-medium text-bone">
                  {r.game}
                </th>
                <td className="px-5 py-4 text-bone-dim">
                  {r.player && r.memberSlug ? (
                    <Link
                      href={playerHref(r.memberSlug)}
                      className="text-bone underline decoration-line underline-offset-4 hover:decoration-accent"
                    >
                      {r.player}
                    </Link>
                  ) : (
                    (r.player ?? '–')
                  )}
                </td>
                <td className={cx('px-5 py-4 whitespace-nowrap', top ? 'text-bone' : 'text-faint')}>
                  {r.placement}
                </td>
                {anyPrize && (
                  <td className="px-5 py-4 text-right tabular-nums text-bone-dim">
                    {r.prizeUsd != null ? formatUsd(r.prizeUsd) : '–'}
                  </td>
                )}
                {anyPoints && (
                  <td className="px-5 py-4 text-right tabular-nums text-bone-dim">
                    {r.points ?? '–'}
                  </td>
                )}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

/** One edition as a wide row: year, where and when, best finish, key numbers. */
export function EditionRow({
  edition: e,
  headingLevel = 'h2',
}: {
  edition: EventEdition
  headingLevel?: 'h2' | 'h3'
}) {
  const Heading = headingLevel
  const best = bestResult(e)
  const prize = editionPrizeTotal(e)
  const where = [e.city, e.country].filter(Boolean).join(', ')
  return (
    <Link
      href={`/ewc/${e.year}`}
      className="group grid gap-x-12 gap-y-6 py-12 focus-visible:outline-none lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)_minmax(0,20rem)] lg:items-start"
    >
      <div>
        <p className="display text-[5.5rem] leading-[0.85] text-bone transition-colors group-hover:text-accent group-focus-visible:text-accent sm:text-[7.5rem]">
          {e.year}
        </p>
        <EditionStatus status={e.status} className="mt-4" />
      </div>

      <div className="min-w-0">
        <p className="text-sm text-bone-dim">
          {where}
          <span className="mx-2 text-faint" aria-hidden>
            /
          </span>
          {formatDayRange(e.startDate, e.endDate)}
        </p>
        <Heading className="display mt-3 text-balance text-3xl leading-[1.05] text-bone sm:text-[2.6rem]">
          {best ? best.headline : e.title}
        </Heading>
        <p className="mt-4 max-w-2xl text-pretty leading-relaxed text-bone-dim">{e.summary}</p>
        <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-bone underline decoration-line underline-offset-[6px] transition-colors group-hover:decoration-accent group-focus-visible:decoration-accent">
          Open {e.shortTitle}
        </span>
      </div>

      <dl className="grid grid-cols-3 gap-4 border-t border-line pt-5 lg:grid-cols-1 lg:gap-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-1">
        <RowStat label="Club points" value={e.clubPoints != null ? String(e.clubPoints) : '–'} />
        {SHOW_MONEY ? (
          <RowStat label="Prize money won" value={prize != null ? formatUsd(prize) : '–'} />
        ) : (
          <RowStat label="Top-8 finishes" value={String(editionTopEights(e))} />
        )}
        <RowStat
          label="Games in the line-up"
          value={e.lineup.length ? String(e.lineup.length) : '–'}
        />
      </dl>
    </Link>
  )
}

function RowStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-faint">{label}</dt>
      <dd className="display mt-1 text-2xl tabular-nums text-bone sm:text-3xl">{value}</dd>
    </div>
  )
}
