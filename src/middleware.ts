import { NextResponse, type NextRequest } from 'next/server'

import { hasPlayerHost, playerSubdomainsOn, playerUrl, rootHost, siteUrl, subdomainOf } from '@/lib/urls'

// Per-player hosts (see src/lib/urls.ts). One deployment serves every host:
//
//   mortal.example.com/              → rewrite to /players/mortal (URL bar unchanged)
//   mortal.example.com/<anything>    → 308 to example.com/<anything> (main site pages)
//   example.com/players/mortal       → 301 to mortal.example.com (one URL per profile)
//
// On Vercel's domain the player host is mortal-s8ulverse.vercel.app instead.
// Only members with a host (NEXT_PUBLIC_PLAYER_SUBDOMAINS) get the 301; the rest
// keep /players/<slug>.
//
// The rewrite targets the existing ISR route, so caching and the admin's
// revalidatePath('/players/<slug>') keep working unchanged. An unknown subdomain
// lands on /players/<label>, which 404s like any missing profile.
//
// Never touched: Next internals, Payload's /api (media files must load on player
// hosts too), the CSP report sink, and any path with a file extension (robots.txt,
// sitemap.xml, logos, the web manifest).

const OLD_PROFILE = /^\/players\/([a-z0-9-]+)\/?$/

export function middleware(req: NextRequest) {
  if (!playerSubdomainsOn) return NextResponse.next()

  const host = (req.headers.get('host') ?? '').toLowerCase()
  const { pathname, search } = req.nextUrl
  const player = subdomainOf(host)

  if (player) {
    if (pathname === '/') {
      const url = req.nextUrl.clone()
      url.pathname = `/players/${player}`
      return NextResponse.rewrite(url)
    }
    // Includes /admin: auth cookies and CSRF origins belong to the main host.
    return NextResponse.redirect(`${siteUrl}${pathname}${search}`, 308)
  }

  const isMainHost = host === rootHost || host === `www.${rootHost}`
  const old = isMainHost ? OLD_PROFILE.exec(pathname) : null
  if (old && hasPlayerHost(old[1])) return NextResponse.redirect(`${playerUrl(old[1])}${search}`, 301)

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/|api/|csp-report|.*\\.[a-zA-Z0-9]+$).*)'],
}
