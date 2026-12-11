/**
 * Soft edge vignette that melts full-bleed footage into the story's dusk colour (dawn-900, the same
 * colour Scene 1 dims toward), so hand-offs between scenes never show a hard frame edge.
 */
export function Vignette({ strength = 1 }: { strength?: number }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{
        opacity: strength,
        background:
          'radial-gradient(ellipse 75% 70% at 50% 48%, rgba(38,51,58,0) 52%, rgba(38,51,58,0.55) 78%, rgba(38,51,58,0.92) 100%)',
      }}
    />
  )
}

/** Bottom-third dark gradient that keeps story copy readable over footage. */
export function TextScrim({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-x-0 bottom-0 h-[55svh] ${className}`}
      style={{ background: 'linear-gradient(0deg, rgba(16,20,22,0.78) 0%, rgba(16,20,22,0.45) 45%, rgba(16,20,22,0) 100%)' }}
    />
  )
}
