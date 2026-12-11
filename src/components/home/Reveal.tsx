import type { ReactNode } from 'react'
import { m, useReducedMotion } from 'framer-motion'

/** Fades content up once as it scrolls into view. Reduced motion: a plain fade. */
export function Reveal({ children, delay = 0, className = '', as = 'div' }: { children: ReactNode; delay?: number; className?: string; as?: 'div' | 'li' | 'article' }) {
  const reduced = useReducedMotion()
  const Tag = m[as]
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: reduced ? 0 : 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: reduced ? 0.4 : 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Tag>
  )
}

export function SectionHeading({ eyebrow, title, intro, id, align = 'left', tone = 'light' }: { eyebrow: string; title: ReactNode; intro?: ReactNode; id: string; align?: 'left' | 'center'; tone?: 'light' | 'dark' }) {
  return (
    <Reveal className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <p className={`eyebrow ${tone === 'dark' ? 'text-fox-300' : 'text-fox-600'}`}>{eyebrow}</p>
      <h2 id={id} className={`mt-3 text-[clamp(2.2rem,4.6vw,3.6rem)] leading-[1.05] ${tone === 'dark' ? 'text-cream-50' : 'text-cocoa-900'}`}>
        {title}
      </h2>
      {intro && <p className={`mt-4 text-lg ${tone === 'dark' ? 'text-cream-200/75' : 'text-ink-soft'}`}>{intro}</p>}
    </Reveal>
  )
}
