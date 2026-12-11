import { Fragment } from 'react'

/**
 * Rolling digits (translateY only). `text` like "2–3 days under the sun": every digit rolls up from 0.
 * The static DOM shows the final digits (reduced motion); `rollOdometer` animates them.
 */
export function Odometer({ text, className = '' }: { text: string; className?: string }) {
  const parts = text.split(/(\d)/)
  return (
    <p data-odometer className={className}>
      <span className="sr-only">{text}</span>
      {parts.map((part, i) =>
        /^\d$/.test(part) ? (
          <span key={i} aria-hidden className="inline-block h-[1em] overflow-hidden align-[-0.12em] leading-none tabular-nums">
            <span data-odo-col data-target={part} data-anim className="flex flex-col" style={{ transform: `translateY(${-(+part / (+part + 1)) * 100}%)` }}>
              {Array.from({ length: +part + 1 }, (_, d) => (
                <span key={d} className="block h-[1em]">
                  {d}
                </span>
              ))}
            </span>
          </span>
        ) : (
          <Fragment key={i}>
            <span aria-hidden>{part}</span>
          </Fragment>
        ),
      )}
    </p>
  )
}

export function rollOdometer(tl: gsap.core.Timeline, scene: HTMLElement, position: number, duration: number) {
  scene.querySelectorAll<HTMLElement>('[data-odo-col]').forEach((col, i) => {
    const t = Number(col.dataset.target)
    tl.fromTo(col, { y: 0, yPercent: 0 }, { yPercent: -(t / (t + 1)) * 100, duration, ease: 'power2.out' }, position + i * duration * 0.25)
  })
}
