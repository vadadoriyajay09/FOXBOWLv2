import { AnimatePresence, m } from 'framer-motion'
import { getLenis } from '@/lib/lenis'

/** Fixed bottom-right while the story is on screen; glides to the target section with Lenis. */
export function SkipStory({ visible, targetId }: { visible: boolean; targetId: string }) {
  const skip = () => {
    const target = document.getElementById(targetId)
    if (!target) return
    const lenis = getLenis()
    const focusTarget = () => target.focus({ preventScroll: true })
    if (lenis) lenis.scrollTo(target, { offset: -72, duration: 1.8, onComplete: focusTarget })
    else {
      // Lenis is off for reduced-motion users: jump without animation
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 72, behavior: 'auto' })
      focusTarget()
    }
  }

  return (
    <AnimatePresence>
      {visible && (
        <m.button
          type="button"
          onClick={skip}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-5 right-5 z-40 rounded-full bg-cream-50/80 px-4 py-2.5 text-sm font-medium text-ink shadow-[0_6px_24px_-8px_rgba(31,24,20,0.35)] ring-1 ring-ink/10 backdrop-blur-md transition-colors hover:bg-cream-50 md:bottom-8 md:right-8"
        >
          Skip story <span aria-hidden>↓</span>
        </m.button>
      )}
    </AnimatePresence>
  )
}
