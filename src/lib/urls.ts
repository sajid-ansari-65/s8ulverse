// Public URL helpers, including per-player subdomains.
//
// With NEXT_PUBLIC_PLAYER_SUBDOMAINS="true", every member's profile lives at
// <slug>.<root domain> (mortal.example.com) instead of /players/<slug>.
// src/middleware.ts does the routing; everything here only BUILDS URLs, so it is
// safe to import from server components, client components and middleware.
//
// The switch stays off until a real domain is in place: a wildcard needs a domain
// whose nameservers are on Vercel. *.vercel.app cannot work: its certificate
// covers one label only, so mortal.project.vercel.app fails TLS. We refuse to
// turn on there rather than print links that can never load.

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '')

const site = new URL(siteUrl)

/** The bare host players hang off: "example.com" (www stripped), "localhost:3000" in dev. */
export const rootHost = site.host.toLowerCase().replace(/^www\./, '')

export const playerSubdomainsOn =
  process.env.NEXT_PUBLIC_PLAYER_SUBDOMAINS === 'true' && !rootHost.endsWith('.vercel.app')

/**
 * Labels that can never be a player: infrastructure names, plus anything we may
 * want for the platform later. Member slugs are validated against this list.
 */
export const RESERVED_SUBDOMAINS: ReadonlySet<string> = new Set([
  'www', 'admin', 'api', 'app', 'assets', 'auth', 'blog', 'cdn', 'dashboard', 'dev',
  'docs', 'ftp', 'help', 'img', 'login', 'mail', 'media', 'news', 'shop', 'smtp',
  'staging', 'static', 'status', 'store', 'support', 'test',
])

/** A single DNS label: lowercase letters, digits, inner hyphens, at most 63 characters. */
export const DNS_LABEL = /^(?=.{1,63}$)[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Absolute profile URL: the subdomain when on, otherwise /players/<slug> on the main site. */
export function playerUrl(slug: string): string {
  return playerSubdomainsOn
    ? `${site.protocol}//${slug}.${rootHost}`
    : `${siteUrl}/players/${slug}`
}

/** Profile link for <Link href>: relative while subdomains are off, so client navigation stays. */
export function playerHref(slug: string): string {
  return playerSubdomainsOn ? playerUrl(slug) : `/players/${slug}`
}

/**
 * Main-site link for <Link href>. With subdomains on, a relative "/orgs" clicked on
 * mortal.example.com would stay on the player host, so make it absolute. On the
 * main site Next still treats a same-origin absolute URL as a client navigation.
 */
export function siteHref(href: string): string {
  if (!playerSubdomainsOn || !href.startsWith('/') || href.startsWith('//')) return href
  return `${siteUrl}${href}`
}

/** The player slug a request host addresses, or null for the main site / anything else. */
export function subdomainOf(host: string): string | null {
  const h = host.toLowerCase()
  if (h === rootHost || h === `www.${rootHost}`) return null
  if (!h.endsWith(`.${rootHost}`)) return null // preview *.vercel.app, other domains
  const label = h.slice(0, -(rootHost.length + 1))
  if (!DNS_LABEL.test(label) || RESERVED_SUBDOMAINS.has(label)) return null
  return label
}
