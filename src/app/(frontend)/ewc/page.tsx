import type { Metadata } from 'next'

import { Reveal } from '@/components/motion/Reveal'
import { PageHero } from '@/components/site/PageHero'
import { EditionRow } from '@/components/site/EwcEdition'
import { JsonLd } from '@/components/seo/JsonLd'
import { Container } from '@/components/ui'
import { getEventEditions, getPageIntros } from '@/lib/data'
import { siteUrl } from '@/lib/urls'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const intros = await getPageIntros()
  return {
    title: `${intros.ewc.title} archive`,
    description: intros.ewc.subtitle,
    alternates: { canonical: '/ewc' },
  }
}

export default async function EwcArchivePage() {
  const [editions, intros] = await Promise.all([getEventEditions(), getPageIntros()])

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name: `${intros.ewc.title} archive`,
          itemListElement: editions.map((e, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: `${siteUrl}/ewc/${e.year}`,
            name: e.title,
          })),
        }}
      />

      <PageHero
        kicker={intros.ewc.kicker}
        title={intros.ewc.title}
        subtitle={intros.ewc.subtitle}
        ghost="EWC"
      />

      <Container className="pb-32">
        {editions.length === 0 ? (
          <p className="py-16 text-lg text-bone-dim">No editions have been added yet.</p>
        ) : (
          <ol>
            {editions.map((e) => (
              <li key={e.id} className="border-b border-line">
                <Reveal>
                  <EditionRow edition={e} />
                </Reveal>
              </li>
            ))}
          </ol>
        )}
      </Container>
    </>
  )
}
