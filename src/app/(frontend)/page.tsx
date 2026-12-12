import Link from 'next/link'
import { Suspense } from 'react'

import { Hero } from '@/components/site/Hero'
import { StatsBand } from '@/components/site/StatsBand'
import { EditionRow, bestResult } from '@/components/site/EwcEdition'
import { LiveNowSection } from '@/components/site/LiveNowSection'
import { MatchTicker, type TickerItem } from '@/components/site/MatchTicker'
import { TrophyWall } from '@/components/site/TrophyWall'
import { KitShowcase } from '@/components/site/KitShowcase'
import { SpotlightBand } from '@/components/site/SpotlightBand'
import { OrgsGrid } from '@/components/site/OrgsGrid'
import { RosterGrid } from '@/components/site/RosterGrid'
import { FoundersGrid } from '@/components/site/FoundersStrip'
import { Magnetic } from '@/components/motion/Magnetic'
import { Reveal } from '@/components/motion/Reveal'
import { DrawLine } from '@/components/motion/DrawLine'
import { Container } from '@/components/ui'
import { JsonLd } from '@/components/seo/JsonLd'
import {
  getAchievements,
  getAllOrgs,
  getEventEditions,
  getFeaturedMembers,
  getFounders,
  getHomepage,
  getNavigation,
  getPageIntros,
  getRosterStats,
  getSiteSettings,
  getSpotlight,
  getUpcomingMatches,
} from '@/lib/data'
import { playerUrl, siteUrl } from '@/lib/urls'

export const revalidate = 3600


// Section heading with a "view all" link — used for the homepage teasers that
// point into the dedicated pages.
function TeaserHeading({
  kicker,
  title,
  href,
  cta,
}: {
  kicker: string
  title: string
  href: string
  cta: string
}) {
  return (
    <div className="relative flex items-end justify-between gap-6 border-b border-line pb-5">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-kicker text-accent">{kicker}</p>
        <h2 className="display mt-3 text-4xl text-bone sm:text-6xl">{title}</h2>
      </div>
      <Link
        href={href}
        className="group shrink-0 font-mono text-[11px] uppercase tracking-[0.2em] text-bone-dim transition-colors hover:text-accent"
      >
        {cta}{' '}
        <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
      </Link>
      <DrawLine className="absolute -bottom-px left-0 w-24" />
    </div>
  )
}

export default async function HomePage() {
  const [orgs, members, stats, matches, home, editions, site, nav, achievements, founders, intros, spot] = await Promise.all([
    getAllOrgs(),
    getFeaturedMembers(),
    getRosterStats(),
    getUpcomingMatches(),
    getHomepage(),
    getEventEditions(),
    getSiteSettings(),
    getNavigation(),
    getAchievements(),
    getFounders(),
    getPageIntros(),
    getSpotlight(),
  ])
  const orgNames = orgs.length ? orgs.map((o) => o.shortName ?? o.name) : site.familyOrgs

  // The newest Esports World Cup edition: its own teaser block + a ticker line.
  const latestEdition = editions[0] ?? null
  const latestBest = latestEdition ? bestResult(latestEdition) : null

  // Broadcast ticker: the latest titles (gold), the newest EWC finish, then any
  // real live/upcoming fixtures (past-dated ones are filtered out in the reader).
  const tickerItems: TickerItem[] = [
    // The spotlight moment (a final in progress, say) leads the strip.
    ...(spot && spot.eventName
      ? [{
          label: spot.eventName,
          sub: spot.stage === 'result' && spot.result ? spot.result : (spot.org?.name ?? spot.whenWhere) || undefined,
          status: (spot.stage === 'upcoming' ? 'upcoming' : spot.stage === 'live' ? 'live' : 'result') as TickerItem['status'],
        }]
      : []),
    ...achievements
      .filter((a) => a.placement === 'CHAMPION')
      .slice(0, 4)
      .map((a) => ({
      label: a.title,
      sub: a.year,
      status: 'champion' as const,
    })),
    ...(latestEdition && latestBest
      ? [{ label: `${latestEdition.shortTitle}: ${latestBest.headline}`, sub: latestEdition.city, status: 'result' as const }]
      : []),
    ...matches.slice(0, 5).map((m) => ({
      label: `vs ${m.opponent}`,
      sub: m.competition ?? m.event ?? undefined,
      status: (m.status === 'LIVE' ? 'live' : 'upcoming') as TickerItem['status'],
    })),
  ]

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'WebSite',
              '@id': `${siteUrl}/#website`,
              name: site.siteName,
              url: siteUrl,
              description: site.seo.metaDescription,
            },
            {
              '@type': 'SportsOrganization',
              '@id': `${siteUrl}/#s8ul`,
              name: site.schema.orgName,
              alternateName: site.schema.alternateNames,
              url: siteUrl,
              sport: 'Esports',
              location: { '@type': 'Place', name: site.schema.location },
              sameAs: nav.social.map((s) => s.url).filter(Boolean),
            },
            {
              '@type': 'ItemList',
              name: 'Featured roster',
              itemListElement: members.map((m, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                url: playerUrl(m.slug),
                name: m.ign,
              })),
            },
          ],
        }}
      />

      <Hero
        orgs={orgNames}
        memberCount={stats.members}
        content={{
          heroEyebrow: home.heroEyebrow,
          heroHeadline: home.heroHeadline,
          heroGhostText: home.heroGhostText,
          heroSubtitle: home.heroSubtitle,
          heroCtaLabel: home.heroCtaLabel,
          heroCtaHref: home.heroCtaHref,
        }}
      />

      {/* SPOTLIGHT — one big moment (a final, a qualifier), from the Spotlight global. */}
      {spot && <SpotlightBand spot={spot} />}

      {/* Broadcast results/schedule strip — season at a glance. */}
      <MatchTicker items={tickerItems} />

      {/* Streamed: the YouTube live-check is slow + external, so it must not
          block the page's first paint. Renders nothing until someone is live. */}
      <Suspense fallback={null}>
        <LiveNowSection />
      </Suspense>

      <StatsBand
        members={stats.members}
        orgs={stats.orgs}
        titles={stats.titles}
        reach={stats.reach}
        labels={{
          members: home.statMembersLabel,
          orgs: home.statOrgsLabel,
          titles: home.statTitlesLabel,
          reach: home.statReachLabel,
        }}
        overrides={{
          members: home.statMembersValue,
          orgs: home.statOrgsValue,
          titles: home.statTitlesValue,
          reach: home.statReachValue,
        }}
      />

      {/* TROPHY WALL — the cabinet, led by the latest title in gold foil. */}
      <TrophyWall achievements={achievements} />

      {/* ESPORTS WORLD CUP: the newest edition, pointing into the year-by-year archive. */}
      {latestEdition && (
        <Container className="pt-28">
          <Reveal>
            <TeaserHeading
              kicker={intros.ewc.title}
              title={`${latestEdition.shortTitle}, ${latestEdition.city}`}
              href="/ewc"
              cta={editions.length > 1 ? 'Every year' : 'The archive'}
            />
          </Reveal>
          <Reveal>
            <EditionRow edition={latestEdition} headingLevel="h3" />
          </Reveal>
        </Container>
      )}

      {/* KIT SHOWCASE + sponsor wall */}
      <KitShowcase kicker={home.kitKicker} title={home.kitTitle} kits={home.kits} sponsors={home.sponsors} />

      {/* ORGS TEASER */}
      <Container className="pt-28">
        <Reveal>
          <TeaserHeading
            kicker={home.orgsKicker}
            title={home.orgsTitle}
            href="/orgs"
            cta="All orgs"
          />
        </Reveal>
        <OrgsGrid orgs={orgs} />
      </Container>

      {/* ROSTER TEASER — the hero's "Enter roster" button scrolls here (#roster). */}
      <section id="roster" className="scroll-mt-24">
        <Container className="pt-28">
          <Reveal>
            <TeaserHeading
              kicker={home.rosterKicker}
              title={home.rosterTitle}
              href="/players"
              cta="Full roster"
            />
          </Reveal>
          <RosterGrid members={members} />
        </Container>
      </section>

      {/* FOUNDERS — the people behind the family. */}
      {founders.length > 0 && (
        <Container className="pt-28">
          <Reveal>
            <TeaserHeading
              kicker={intros.founders.kicker}
              title={intros.founders.title}
              href="/about"
              cta="Our story"
            />
          </Reveal>
          <FoundersGrid founders={founders} />
        </Container>
      )}

      {/* CLOSING CTA */}
      <Container className="pt-28">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-line bg-raise/40 px-8 py-16 text-center sm:py-20">
            <div aria-hidden className="kit-mesh pointer-events-none absolute inset-0 opacity-70" />
            <div aria-hidden className="grain pointer-events-none absolute inset-0" />
            <p className="relative font-mono text-[11px] uppercase tracking-kicker text-accent">
              {home.ctaEyebrow}
            </p>
            <h2 className="relative mx-auto mt-5 max-w-3xl text-balance display text-5xl leading-[0.95] text-bone sm:text-7xl">
              {home.ctaTitle}
            </h2>
            <div className="relative mt-10 flex flex-wrap items-center justify-center gap-4 font-mono text-[11px] uppercase tracking-[0.2em]">
              <Magnetic strength={0.5}>
                <Link
                  href={home.ctaPrimaryHref}
                  className="inline-block rounded-full bg-accent px-6 py-3 text-ink transition-transform hover:scale-[1.03]"
                >
                  {home.ctaPrimaryLabel}
                </Link>
              </Magnetic>
              <Magnetic strength={0.4}>
                <Link
                  href={home.ctaSecondaryHref}
                  className="inline-block rounded-full border border-line px-6 py-3 text-bone-dim transition-colors hover:border-accent/50 hover:text-bone"
                >
                  {home.ctaSecondaryLabel}
                </Link>
              </Magnetic>
            </div>
          </div>
        </Reveal>
      </Container>
    </>
  )
}
