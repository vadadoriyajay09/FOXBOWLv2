import { useRef, type ReactNode } from 'react'
import { m, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'

/**
 * 3D tilt on pointer move (mouse/pen only; touch and reduced motion get a flat card).
 * A soft highlight follows the pointer. Transform + opacity only.
 */
export function TiltCard({ children, max = 9 }: { children: ReactNode; max?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const spring = { stiffness: 180, damping: 18, mass: 0.6 }
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), spring)
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), spring)
  const glowX = useTransform(px, v => `${v * 100}%`)
  const glowY = useTransform(py, v => `${v * 100}%`)
  const glow = useMotionValue(0)
  const glowOpacity = useSpring(glow, spring)
  const background = useTransform([glowX, glowY], ([x, y]) => `radial-gradient(circle at ${x} ${y}, rgba(255,255,255,0.45), rgba(255,255,255,0) 55%)`)

  const onMove = (e: React.PointerEvent) => {
    if (reduced || e.pointerType === 'touch' || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width)
    py.set((e.clientY - r.top) / r.height)
    glow.set(1)
  }
  const onLeave = () => {
    px.set(0.5)
    py.set(0.5)
    glow.set(0)
  }

  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} style={{ perspective: 1100 }}>
      <m.div style={reduced ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }} className="relative">
        {children}
        {!reduced && <m.div aria-hidden className="pointer-events-none absolute inset-0 rounded-[1.75rem] mix-blend-soft-light" style={{ background, opacity: glowOpacity }} />}
      </m.div>
    </div>
  )
}
