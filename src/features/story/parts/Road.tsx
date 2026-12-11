/**
 * Flat road under the truck: a pale band with an edge line and a dashed centre line. The dashes are
 * one very wide strip moved with transform only (`[data-road-dashes]`, xPercent); `[data-road-posts]`
 * is a slower row of kilometre posts behind the road for depth.
 */
export function Road({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-x-0 overflow-hidden ${className}`}>
      {/* kilometre posts on the far side of the road (they sit just above the road's top edge) */}
      <div data-road-posts data-anim className="absolute left-0 top-0 h-[14px] w-[400vw] -translate-y-full" style={{ backgroundImage: 'linear-gradient(to right, rgba(51,32,26,0.22) 0 3px, transparent 3px)', backgroundSize: '22vw 100%' }} />
      <div className="absolute inset-0 bg-cocoa-900/[0.07]" />
      <div className="absolute inset-x-0 top-0 h-px bg-cocoa-900/20" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-cocoa-900/10" />
      <div data-road-dashes data-anim className="absolute left-0 top-1/2 h-[3px] w-[800vw] -mt-[1.5px]" style={{ backgroundImage: 'linear-gradient(to right, rgba(255,250,240,0.95) 0 4vw, transparent 4vw)', backgroundSize: '8vw 100%' }} />
    </div>
  )
}
