'use client'

import { useState } from 'react'

// Broadcast-style strip of season moments: championships (gold), results,
// live matches (red pulse) and upcoming fixtures (kit blue). CSS marquee, with
// a Pause button so the moving row can be stopped by touch and keyboard too,
// not only by hovering (WCAG 2.2.2). Items are built on the homepage from
// admin data (Achievements, Event editions, Matches).

export type TickerStatus = 'champion' | 'result' | 'live' | 'upcoming'

export interface TickerItem {
  label: string
  sub?: string
  status: TickerStatus
}

const dot: Record<TickerStatus, string> = {
  champion: 'bg-accent-metal',
  result: 'bg-bone-dim',
  live: 'bg-red-500 animate-livepulse',
  upcoming: 'bg-accent',
}

const tag: Record<TickerStatus, string> = {
  champion: 'text-accent-metal',
  result: 'text-bone-dim',
  live: 'text-red-400',
  upcoming: 'text-accent',
}

const tagLabel: Record<TickerStatus, string> = {
  champion: 'Champions',
  result: 'Result',
  live: 'Live',
  upcoming: 'Upcoming',
}

function Row({ items, hidden }: { items: TickerItem[]; hidden?: boolean }) {
  return (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-12 pr-12">
      {items.map((it, i) => (
        <li key={i} className="flex items-center gap-3 whitespace-nowrap">
          <span aria-hidden className={`h-2 w-2 rounded-full ${dot[it.status]}`} />
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-bone">
            {it.label}
          </span>
          {it.sub && (
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-faint">
              {it.sub}
            </span>
          )}
          <span className={`font-mono text-[10px] uppercase tracking-[0.22em] ${tag[it.status]}`}>
            {tagLabel[it.status]}
          </span>
          <span aria-hidden className="text-faint">
            ✦
          </span>
        </li>
      ))}
    </ul>
  )
}

export function MatchTicker({ items }: { items: TickerItem[] }) {
  const [paused, setPaused] = useState(false)
  if (!items.length) return null

  return (
    <section
      aria-label="Season highlights"
      className="group relative flex items-center border-y border-line bg-ink-2/60 backdrop-blur"
    >
      <div className="min-w-0 flex-1 overflow-hidden py-3 mask-fade-x">
        <div
          className={`flex w-max animate-marquee items-center group-hover:[animation-play-state:paused] ${
            paused ? '[animation-play-state:paused]' : ''
          }`}
        >
          <Row items={items} />
          <Row items={items} hidden />
        </div>
      </div>

      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        className="mr-3 flex h-8 shrink-0 motion-reduce:hidden items-center gap-2 rounded-full border border-line px-3 font-mono text-[10px] uppercase tracking-[0.2em] text-bone-dim transition-colors hover:border-bone/30 hover:text-bone focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:mr-6"
      >
        {paused ? (
          <svg aria-hidden viewBox="0 0 10 10" className="h-2.5 w-2.5 fill-current">
            <path d="M2 1l7 4-7 4z" />
          </svg>
        ) : (
          <svg aria-hidden viewBox="0 0 10 10" className="h-2.5 w-2.5 fill-current">
            <path d="M2 1h2v8H2zM6 1h2v8H6z" />
          </svg>
        )}
        {paused ? 'Play' : 'Pause'}
      </button>
    </section>
  )
}
