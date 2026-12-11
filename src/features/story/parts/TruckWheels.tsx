import rear from '@/assets/cutouts/truck-wheel-rear.webp'
import front from '@/assets/cutouts/truck-wheel-front.webp'
import geo from '@/assets/cutouts/truck-wheels.json'

/**
 * The truck's two real wheels, cut from truck.webp as round discs (scripts/truck-wheels.mjs), laid
 * exactly over the originals in the truck's box so they can spin. Rotate `[data-wheel]`.
 */
const SRC = { rear, front }

/** the tyre's rolling radius, in truck.webp pixels (88 at the flattened contact, 90.5 at the top) */
const ROLL_R = 89.5

/**
 * Degrees a wheel turns while the truck covers `distance` truck widths over the road, so the tyre
 * never slides. Truck and road are both sized in vw, so this holds at every screen size.
 */
export function wheelTurn(distance: number) {
  return ((distance * geo.W) / ROLL_R) * (180 / Math.PI)
}

export function TruckWheels({ load = true }: { load?: boolean }) {
  return (
    <>
      {(['rear', 'front'] as const).map(name => {
        const c = geo[name]
        return (
          <img
            key={name}
            data-wheel
            data-anim
            src={load ? SRC[name] : undefined}
            alt=""
            aria-hidden
            width={geo.size}
            height={geo.size}
            decoding="async"
            className="absolute max-w-none"
            style={{
              left: `${((c.cx - geo.size / 2) / geo.W) * 100}%`,
              top: `${((c.cy - geo.size / 2) / geo.H) * 100}%`,
              width: `${(geo.size / geo.W) * 100}%`,
              height: `${(geo.size / geo.H) * 100}%`,
            }}
          />
        )
      })}
    </>
  )
}
