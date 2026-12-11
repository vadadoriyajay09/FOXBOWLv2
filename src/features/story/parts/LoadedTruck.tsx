import truck from '@/assets/cutouts/truck.webp'
import sack from '@/assets/cutouts/sack.webp'
import { LOAD_SACK_W, LOAD_SACKS, SACK, TRUCK, TRUCK_BED } from '../v2/config'
import { Cutout } from './Cutout'
import { TruckWheels } from './TruckWheels'

/**
 * The truck as scene 4 leaves it: three sacks standing in the bed (behind the truck picture, so the
 * side wall hides their lower half). Same box and classes as scene 4's truck, so a later scene can
 * take over from it without a visible jump.
 * Animate `[data-truck]` to move all of it, `[data-truck-load]` for the body + sacks (bounce).
 */
export const TRUCK_BOX = 'absolute bottom-[38svh] left-[4vw] w-[92vw] md:bottom-[20svh] md:left-[8vw] md:w-[58vw]'
/** scene 4's truck box, in vw: where it stands, and how far it must move to be centred */
export const TRUCK_LEFT_VW = { mobile: 4, desktop: 8 }
export const TRUCK_W_VW = { mobile: 92, desktop: 58 }

const SACK_H = (LOAD_SACK_W * (SACK.h / SACK.w) * TRUCK.w) / TRUCK.h

export function LoadedTruck({ load = true, className = '' }: { load?: boolean; className?: string }) {
  return (
    <div data-truck data-anim className={`${TRUCK_BOX} ${className}`} style={{ aspectRatio: `${TRUCK.w} / ${TRUCK.h}`, translate: `0 ${(1 - TRUCK_BED.ground) * 100}%` }}>
      <div aria-hidden className="absolute inset-x-[2%] bottom-[0%] h-[8%] rounded-[50%] bg-cocoa-900/30 blur-lg" />
      <div data-truck-load data-anim className="absolute inset-0">
        {LOAD_SACKS.map((s, i) => (
          <Cutout
            key={i}
            data-truck-sack={String(i)}
            src={sack}
            load={load}
            width={SACK.w}
            height={SACK.h}
            className="absolute"
            style={{ left: `${(s.bed - LOAD_SACK_W / 2) * 100}%`, width: `${LOAD_SACK_W * 100}%`, top: `${(TRUCK_BED.floor - SACK_H) * 100}%`, height: `${SACK_H * 100}%` }}
          />
        ))}
        <Cutout src={truck} load={load} width={TRUCK.w} height={TRUCK.h} alt="An orange flatbed truck loaded with three sacks of makhana" className="absolute inset-0 h-full w-full" />
        <TruckWheels load={load} />
      </div>
    </div>
  )
}
