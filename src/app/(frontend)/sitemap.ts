import type { MetadataRoute } from 'next'

import { getAllMemberSlugs, getAllOrgSlugs, getAllPageSlugs, getEventEditions } from '@/lib/data'
import { playerUrl } from '@/lib/urls'

const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

const STATIC_PATHS = ['/', '/players', '/orgs', '/ewc', '/achievements', '/about']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [memberSlugs, orgSlugs, pageSlugs, editions] = await Promise.all([
    getAllMemberSlugs(),
    getAllOrgSlugs(),
    getAllPageSlugs(),
    getEventEditions(),
  ])
  const now = new Date()

  return [
    ...STATIC_PATHS.map((path) => ({
      url: `${base}${path === '/' ? '' : path}`,
      lastModified: now,
      priority: path === '/' ? 1 : 0.8,
    })),
    ...editions.map((e) => ({
      url: `${base}/ewc/${e.year}`,
      lastModified: now,
      priority: 0.6,
    })),
    ...orgSlugs.map((slug) => ({
      url: `${base}/orgs/${slug}`,
      lastModified: now,
      priority: 0.7,
    })),
    // Absolute per-player URL: the subdomain when subdomains are on. Search
    // Console accepts these cross-host entries under a Domain property, which
    // covers every subdomain.
    ...memberSlugs.map((slug) => ({
      url: playerUrl(slug),
      lastModified: now,
      priority: 0.7,
    })),
    ...pageSlugs.map((slug) => ({
      url: `${base}/${slug}`,
      lastModified: now,
      priority: 0.5,
    })),
  ]
}
