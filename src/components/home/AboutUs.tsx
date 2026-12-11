import pond from '@/assets/story/pond.webp'
import { FOUNDERS } from '@/data/site'
import { Reveal, SectionHeading } from './Reveal'

const initials = (name: string) =>
  name
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

/** About Foxbowl + founder cards (placeholders until the client sends names and photos). */
export function AboutUs() {
  return (
    <section id="about" aria-labelledby="about-title" className="py-24 md:py-32">
      <div className="container-site">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading id="about-title" eyebrow="About us" title={<>A family snack, <em className="text-fox-600">from Bihar’s ponds</em>.</>} />
            <Reveal delay={0.1} className="mt-6 space-y-4 text-lg text-ink-soft">
              {/* TODO(client): the real founding story */}
              <p>
                Foxbowl started with the makhana we grew up eating: roasted in a kadai at home, a pinch of salt and spice, shared over evening chai. We wanted
                that same snack on every shelf, without the frying and shortcuts of packaged chips.
              </p>
              <p>
                So we work with farming families in Bihar who gather the seeds by hand, dry them in the sun and roast them slowly. Then we season each batch with
                real spices, just enough.
              </p>
              <p className="font-display text-2xl italic text-cocoa-700">हर दाने में माँ का प्यार</p>
            </Reveal>
          </div>
          <Reveal delay={0.1} className="relative">
            <img src={pond} alt="A still lotus pond at dawn in Bihar, where makhana grows" loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-[1.75rem] object-cover shadow-[0_40px_80px_-45px_rgba(92,52,39,0.6)]" />
            <p className="absolute -bottom-5 left-6 rounded-full bg-cream-50 px-4 py-2 text-sm font-medium text-cocoa-700 shadow-[0_10px_30px_-12px_rgba(92,52,39,0.45)]">Grown in the ponds of Bihar</p>
          </Reveal>
        </div>

        <ul className="mt-20 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FOUNDERS.map((f, i) => (
            <Reveal as="li" key={i} delay={i * 0.08} className="rounded-[1.75rem] bg-cream-50 p-7 ring-1 ring-line">
              {f.photo ? (
                <img src={f.photo} alt={f.name} loading="lazy" className="h-20 w-20 rounded-full object-cover" />
              ) : (
                <div aria-hidden className="grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-fox-300 to-fox-600 font-display text-2xl text-cream-50">
                  {initials(f.name)}
                </div>
              )}
              <h3 className="mt-5 text-2xl">{f.name}</h3>
              <p className="eyebrow mt-1 text-fox-600">{f.role}</p>
              <p className="mt-3 text-ink-soft">{f.bio}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
