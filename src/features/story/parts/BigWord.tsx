/**
 * Huge faded word behind a scene (the unitedcarriers look). Purely decorative: hidden from screen
 * readers. Animate `[data-bigword]` with x / xPercent for the slow drift.
 */
export function BigWord({ text, className = '' }: { text: string; className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-x-0 flex select-none justify-center overflow-visible ${className}`}>
      <span data-bigword data-anim className="whitespace-nowrap font-display text-[clamp(6rem,18vw,18rem)] font-medium leading-none tracking-[-0.03em] text-cocoa-900/[0.06]">
        {text}
      </span>
    </div>
  )
}
