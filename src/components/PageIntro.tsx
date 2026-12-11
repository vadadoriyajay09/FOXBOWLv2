import type { ReactNode } from 'react'

export function PageIntro({ eyebrow, title, children }: { eyebrow: string; title: ReactNode; children?: ReactNode }) {
  return (
    <section className="container-site pt-32 pb-12 md:pt-40 md:pb-16">
      <p className="eyebrow text-fox-600">{eyebrow}</p>
      <h1 className="mt-4 max-w-3xl text-5xl leading-[1.02] md:text-7xl">{title}</h1>
      {children && <div className="mt-6 max-w-xl text-lg text-ink-soft">{children}</div>}
    </section>
  )
}
