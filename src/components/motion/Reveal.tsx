'use client'

import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'

import { EASE_OUT, DUR } from '@/lib/motion'

// Scroll-triggered reveal — rises + fades (optionally scale/blur) into view once.
// Use `delay` to orchestrate staggered sequences within a section.
//
// Reduced motion: the markup must stay IDENTICAL to the server render. The server
// can't know the user's setting, so it always emits the hidden initial style
// (opacity 0). Swapping to a plain <div> on the client is a hydration mismatch
// React never repairs, which left that content invisible for reduced-motion
// users. So the tree stays the same and only the transition changes: instant.
export function Reveal({
  children,
  delay = 0,
  y = 26,
  blur = false,
  scale = false,
  className,
}: {
  children: ReactNode
  delay?: number
  y?: number
  blur?: boolean
  scale?: boolean
  className?: string
}) {
  const reduced = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial={{
        opacity: 0,
        y,
        ...(scale ? { scale: 0.96 } : {}),
        ...(blur ? { filter: 'blur(8px)' } : {}),
      }}
      whileInView={{
        opacity: 1,
        y: 0,
        ...(scale ? { scale: 1 } : {}),
        ...(blur ? { filter: 'blur(0px)' } : {}),
      }}
      viewport={{ once: true, margin: '-12% 0px' }}
      transition={reduced ? { duration: 0 } : { duration: DUR.slow, delay, ease: EASE_OUT }}
    >
      {children}
    </motion.div>
  )
}

// Staggered group — children animate in sequence as the group enters view.
// Wrap each child in <RevealItem>. Reduced-motion → instant (same markup, see above).
export function RevealStagger({
  children,
  stagger = 0.08,
  className,
}: {
  children: ReactNode
  stagger?: number
  className?: string
}) {
  const reduced = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-12% 0px' }}
      variants={{ show: { transition: { staggerChildren: reduced ? 0 : stagger } } }}
    >
      {children}
    </motion.div>
  )
}

export function RevealItem({
  children,
  y = 22,
  className,
}: {
  children: ReactNode
  y?: number
  className?: string
}) {
  const reduced = useReducedMotion()

  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y },
        show: { opacity: 1, y: 0, transition: reduced ? { duration: 0 } : { duration: DUR.slow, ease: EASE_OUT } },
      }}
    >
      {children}
    </motion.div>
  )
}
