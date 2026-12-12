import { Reveal, RevealItem, RevealStagger } from '@/components/motion/Reveal'
import { TiltCard } from '@/components/motion/TiltCard'
import { Container, SectionHeading } from '@/components/ui'
import type { HomepageKit } from '@/lib/data'

// The season's kits + sponsor wall. The first kit with a photo of the real shirt
// leads as one wide card; the other photographed kits sit below it in pairs.
// Kits without a photo are drawn in CSS from their two colours as compact rows. Data: the Homepage
// global (kits[] / sponsors[]), with family defaults supplied by the reader.

function Mesh({ kit }: { kit: HomepageKit }) {
  return (
    <div
      aria-hidden
      className="kit-mesh pointer-events-none absolute inset-0 opacity-50"
      style={{ ['--kit-primary' as string]: kit.primary }}
    />
  )
}

const kitLabel = (kit: HomepageKit) => [kit.org, kit.kitName].filter(Boolean).join(', ')

function KitImage({
  photo,
  alt,
  className,
  fixedHeight,
}: {
  photo: NonNullable<HomepageKit['image']>
  alt: string
  className: string
  /** The className sets the height; the width follows the photo. */
  fixedHeight?: boolean
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photo.src}
      alt={alt}
      width={photo.width}
      height={photo.height}
      loading="lazy"
      decoding="async"
      className={`${fixedHeight ? 'w-auto' : 'h-auto'} drop-shadow-[0_30px_50px_rgba(0,0,0,0.55)] ${className}`}
    />
  )
}

function Jersey({
  primary,
  secondary,
  compact,
}: {
  primary: string
  secondary: string
  compact?: boolean
}) {
  // Stylised front-of-shirt: body in secondary (kit white), shoulders + stripe in
  // primary (electric blue), faux number in primary.
  return (
    <div
      aria-hidden
      className={`relative mx-auto aspect-[4/5] w-full max-w-[220px] overflow-hidden ${compact ? 'rounded-lg' : 'rounded-2xl'}`}
      style={{
        background: `linear-gradient(160deg, ${secondary}, color-mix(in srgb, ${secondary} 78%, #000))`,
      }}
    >
      {/* shoulder yokes */}
      <div
        className="absolute left-0 top-0 h-1/3 w-1/2 [clip-path:polygon(0_0,100%_0,40%_100%,0_70%)]"
        style={{ background: primary }}
      />
      <div
        className="absolute right-0 top-0 h-1/3 w-1/2 [clip-path:polygon(0_0,100%_0,100%_70%,60%_100%)]"
        style={{ background: primary }}
      />
      {/* collar */}
      <div
        className="absolute left-1/2 top-0 h-[12%] w-[34%] -translate-x-1/2 rounded-b-full"
        style={{ background: `color-mix(in srgb, ${primary} 70%, #000)` }}
      />
      {/* centre stripe */}
      <div
        className={`absolute bottom-0 left-1/2 top-1/3 -translate-x-1/2 opacity-70 ${compact ? 'w-0.5' : 'w-1.5'}`}
        style={{ background: primary }}
      />
      {/* number */}
      <span
        className={`display absolute inset-x-0 text-center ${compact ? 'bottom-2 text-2xl' : 'bottom-5 text-5xl'}`}
        style={{ color: primary, opacity: 0.9 }}
      >
        07
      </span>
    </div>
  )
}

export function KitShowcase({
  kicker,
  title,
  kits,
  sponsors,
}: {
  kicker: string
  title: string
  kits: HomepageKit[]
  sponsors: string[]
}) {
  if (!kits.length) return null
  const photoKits = kits.filter((k) => k.image)
  const lead = photoKits[0]
  const shirts = photoKits.slice(1)
  const rest = kits.filter((k) => !k.image)
  const hasPhoto = Boolean(lead)
  return (
    <Container className="pt-28">
      <Reveal>
        <SectionHeading
          kicker={kicker}
          title={title}
          index={`${kits.length} ${kits.length === 1 ? 'kit' : 'kits'}`}
        />
      </Reveal>

      <RevealStagger
        stagger={0.1}
        className={`mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 ${hasPhoto ? '' : 'lg:grid-cols-3'}`}
      >
        {lead && [lead].map((kit) => (
          <RevealItem key={kit.org} className="sm:col-span-2">
            <TiltCard
              accent={kit.primary}
              max={2}
              className="group relative overflow-hidden rounded-2xl border border-line bg-raise/40"
            >
              <Mesh kit={kit} />
              <div
                className={`relative grid items-center gap-x-8 gap-y-8 p-6 sm:p-10 lg:px-14 lg:py-12 ${
                  kit.imageBack ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]' : 'lg:grid-cols-2'
                }`}
              >
                {/* Front overlaps the back slightly, so both read as one shirt. */}
                <div className="flex items-center justify-center lg:order-2">
                  <KitImage
                    photo={kit.image!}
                    alt={`${kitLabel(kit)}${kit.imageBack ? ', front' : ''}`}
                    className={kit.imageBack ? 'relative z-10 w-[56%]' : 'w-full max-w-[420px]'}
                  />
                  {kit.imageBack && (
                    <KitImage
                      photo={kit.imageBack}
                      alt={`${kitLabel(kit)}, back`}
                      className="-ml-[9%] w-[53.5%]"
                    />
                  )}
                </div>
                <div className="lg:self-end">
                  <h3 className="display text-balance text-6xl leading-[0.9] text-bone sm:text-8xl">
                    {kit.org}
                  </h3>
                  {kit.kitName && <p className="mt-4 text-lg text-bone-dim">{kit.kitName}</p>}
                </div>
              </div>
            </TiltCard>
          </RevealItem>
        ))}

        {shirts.map((kit, i) => (
          <RevealItem
            key={kit.org + i}
            className={`h-full ${shirts.length % 2 === 1 && i === shirts.length - 1 ? 'sm:col-span-2' : ''}`}
          >
            <TiltCard
              accent={kit.primary}
              max={3}
              className="group relative h-full overflow-hidden rounded-2xl border border-line bg-raise/40"
            >
              <Mesh kit={kit} />
              <div className="relative flex h-full flex-col p-6 sm:p-10">
                <div className="flex flex-1 items-center justify-center">
                  <KitImage
                    photo={kit.image!}
                    alt={kitLabel(kit)}
                    fixedHeight
                    className="h-[300px] max-w-full object-contain sm:h-[340px] lg:h-[420px]"
                  />
                </div>
                <div className="mt-8">
                  <h3 className="display text-5xl leading-[0.9] text-bone sm:text-6xl">{kit.org}</h3>
                  {kit.kitName && <p className="mt-3 text-bone-dim">{kit.kitName}</p>}
                </div>
              </div>
            </TiltCard>
          </RevealItem>
        ))}

        {rest.map((kit, i) => (
          <RevealItem
            key={kit.org + i}
            className={`h-full ${hasPhoto && rest.length % 2 === 1 && i === rest.length - 1 ? 'sm:col-span-2' : ''}`}
          >
            <TiltCard
              accent={kit.primary}
              className={`group relative h-full overflow-hidden rounded-2xl border border-line bg-raise/40 ${
                hasPhoto ? 'p-6' : 'p-8'
              }`}
            >
              <Mesh kit={kit} />
              {/* Beside a real shirt the drawn one steps back to a small row. */}
              <div className={hasPhoto ? 'relative flex items-center gap-6' : 'relative text-center'}>
                <div className={hasPhoto ? 'w-20 shrink-0' : undefined}>
                  <Jersey primary={kit.primary} secondary={kit.secondary} compact={hasPhoto} />
                </div>
                <div className={hasPhoto ? 'min-w-0' : 'mt-7'}>
                  <h3 className="display text-3xl text-bone">{kit.org}</h3>
                  {kit.kitName && <p className="mt-1 text-sm text-bone-dim">{kit.kitName}</p>}
                </div>
              </div>
            </TiltCard>
          </RevealItem>
        ))}
      </RevealStagger>

      {/* SPONSOR WALL */}
      {sponsors.length > 0 && (
        <Reveal>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 rounded-2xl border border-line bg-ink-2/40 px-8 py-6">
            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-faint">
              Backed by
            </span>
            {sponsors.map((s) => (
              <span
                key={s}
                className="font-display text-lg uppercase tracking-wide text-bone-dim transition-colors hover:text-bone"
              >
                {s}
              </span>
            ))}
          </div>
        </Reveal>
      )}
    </Container>
  )
}
