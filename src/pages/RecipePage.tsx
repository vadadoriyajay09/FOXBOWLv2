import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { RECIPE_CATEGORY_LABELS, getRecipe, recipes, type Ingredient, type Recipe } from '@/data/recipes'
import { FLAVOUR_LABELS, products } from '@/data/products'
import { RecipeArt, RecipeCard } from '@/components/recipes/RecipeCard'
import { ProductCard } from '@/components/product/ProductCard'
import { Reveal } from '@/components/home/Reveal'
import { NotFoundPage } from './NotFoundPage'
import { usePageMeta } from '@/lib/meta'

const FRACTIONS: [number, string][] = [
  [0.25, '¼'],
  [1 / 3, '⅓'],
  [0.5, '½'],
  [2 / 3, '⅔'],
  [0.75, '¾'],
]

const WHOLE_UNITS = new Set(['pods', 'cloves', 'leaves'])

/** Kitchen-friendly amounts: fractions for spoons/cups/pieces, rounded grams and ml. */
function formatQty(ing: Ingredient, factor: number) {
  if (ing.scales === false || ing.qty === 0) return ing.unit
  const q = ing.qty * factor
  const unit = ing.unit
  if (unit === 'g' || unit === 'ml') {
    const v = q >= 100 ? Math.round(q / 5) * 5 : Math.round(q)
    return v >= 1000 ? `${+(v / 1000).toFixed(2)} ${unit === 'g' ? 'kg' : 'L'}` : `${v} ${unit}`
  }
  // things you can't halve (pods, cloves, leaves) round up to whole ones
  if (WHOLE_UNITS.has(unit) || (unit === '' && ing.qty >= 3)) return `${Math.max(1, Math.ceil(q))}${unit ? ` ${unit}` : ''}`
  if (unit === 'L') return q < 1 ? `${Math.round((q * 1000) / 10) * 10} ml` : `${+q.toFixed(2)} L`
  const whole = Math.floor(q)
  const rest = q - whole
  let frac = ''
  let w = whole
  if (rest > 0.12) {
    const near = FRACTIONS.reduce((best, f) => (Math.abs(f[0] - rest) < Math.abs(best[0] - rest) ? f : best))
    if (rest > 0.88) w += 1
    else frac = near[1]
  }
  const num = `${w || ''}${frac}` || '¼'
  return unit ? `${num} ${unit}` : num
}

export function RecipePage() {
  const { slug = '' } = useParams()
  const recipe = getRecipe(slug)
  if (!recipe) return <NotFoundPage />
  return <RecipeView key={recipe.slug} recipe={recipe} />
}

function RecipeView({ recipe: r }: { recipe: Recipe }) {
  const [servings, setServings] = useState(r.servings)
  const storeKey = `foxbowl-recipe-${r.slug}`
  const [checked, setChecked] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(storeKey) ?? '[]')
    } catch {
      return []
    }
  })
  useEffect(() => {
    localStorage.setItem(storeKey, JSON.stringify(checked))
  }, [checked, storeKey])
  usePageMeta(`${r.title} recipe`, `${r.summary} Ready in ${r.minutes} minutes, serves ${r.servings}.`)

  const factor = servings / r.servings
  const toggle = (i: number) => setChecked(c => (c.includes(i) ? c.filter(x => x !== i) : [...c, i]))
  const product = r.flavour ? (products.find(p => p.family === r.flavour && p.kind === 'single' && p.grams === 100) ?? products.find(p => p.family === r.flavour)) : products[0]
  const more = recipes.filter(x => x.slug !== r.slug).sort((a, b) => Number(b.category === r.category) - Number(a.category === r.category)).slice(0, 3)

  return (
    <>
      <article>
        <header className="container-site grid items-center gap-10 pt-28 pb-14 md:pt-36 lg:grid-cols-2 lg:gap-16">
          <div>
            <Link to="/recipes" className="text-sm text-ink-soft hover:text-fox-600">
              ← All recipes
            </Link>
            <p className="eyebrow mt-6 text-fox-600">{RECIPE_CATEGORY_LABELS[r.category]}</p>
            <h1 className="mt-3 text-[clamp(2.6rem,5vw,4.4rem)] leading-[1.02]">{r.title}</h1>
            <p className="mt-5 max-w-xl text-lg text-ink-soft">{r.summary}</p>
            <dl className="mt-8 flex flex-wrap gap-3 text-sm">
              {[
                ['Time', `${r.minutes} min`],
                ['Serves', `${r.servings}`],
                ['Level', r.difficulty],
                ...(r.flavour ? [['Best with', FLAVOUR_LABELS[r.flavour]]] : []),
              ].map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-cream-50 px-4 py-2.5 ring-1 ring-line">
                  <dt className="text-xs text-ink-soft">{k}</dt>
                  <dd className="font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="aspect-[4/3] overflow-hidden rounded-[2rem] shadow-[0_40px_80px_-45px_rgba(92,52,39,0.6)] lg:aspect-square">
            <RecipeArt recipe={r} priority />
          </div>
        </header>

        <div className="container-site grid grid-cols-[minmax(0,1fr)] gap-14 pb-24 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-20">
          {/* ingredients */}
          <section aria-labelledby="ing-title" className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-[1.75rem] bg-cream-50 p-6 ring-1 ring-line md:p-8">
              <div className="flex items-center justify-between gap-4">
                <h2 id="ing-title" className="text-2xl">
                  Ingredients
                </h2>
                <div className="flex items-center rounded-full ring-1 ring-line" role="group" aria-label="Servings">
                  <button type="button" disabled={servings <= 1} onClick={() => setServings(s => s - 1)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-cream-200 disabled:opacity-40" aria-label="Fewer servings">
                    −
                  </button>
                  <span className="min-w-[5.5rem] text-center text-sm" aria-live="polite">
                    <strong className="tabular-nums">{servings}</strong> serving{servings === 1 ? '' : 's'}
                  </span>
                  <button type="button" disabled={servings >= 12} onClick={() => setServings(s => s + 1)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-cream-200 disabled:opacity-40" aria-label="More servings">
                    +
                  </button>
                </div>
              </div>

              <ul className="mt-6 space-y-1">
                {r.ingredients.map((ing, i) => {
                  const on = checked.includes(i)
                  return (
                    <li key={ing.item}>
                      <label className="flex cursor-pointer items-start gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-cream-100">
                        <input type="checkbox" checked={on} onChange={() => toggle(i)} className="peer sr-only" />
                        <span aria-hidden className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md ring-1 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-fox-500 ${on ? 'bg-fox-500 text-ink ring-fox-500' : 'bg-cream-50 ring-line'}`}>
                          {on && (
                            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={3}>
                              <path d="M5 12l5 5 9-11" />
                            </svg>
                          )}
                        </span>
                        <span className={`flex-1 transition-colors ${on ? 'text-ink-soft line-through' : ''}`}>{ing.item}</span>
                        <span className={`shrink-0 text-sm font-semibold tabular-nums ${on ? 'text-ink-soft' : 'text-cocoa-700'}`}>{formatQty(ing, factor)}</span>
                      </label>
                    </li>
                  )
                })}
              </ul>
              <div className="mt-5 flex items-center justify-between text-sm text-ink-soft">
                <span>
                  {checked.length} of {r.ingredients.length} ready
                </span>
                {(checked.length > 0 || servings !== r.servings) && (
                  <button
                    type="button"
                    onClick={() => {
                      setChecked([])
                      setServings(r.servings)
                    }}
                    className="font-medium text-fox-600 hover:underline"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* method */}
          <section aria-labelledby="method-title">
            <h2 id="method-title" className="text-3xl">
              Method
            </h2>
            <ol className="mt-8 space-y-8">
              {r.steps.map((s, i) => (
                <Reveal as="li" key={i} delay={i * 0.05} className="grid grid-cols-[3rem_1fr] gap-4">
                  <span className="font-display text-4xl leading-none text-fox-500">{i + 1}</span>
                  <p className="pt-1 text-lg leading-relaxed">{s}</p>
                </Reveal>
              ))}
            </ol>
            {r.tip && (
              <Reveal className="mt-12 rounded-[1.5rem] bg-fox-50 p-6 ring-1 ring-fox-100">
                <p className="eyebrow text-fox-600">Tip</p>
                <p className="mt-2 text-lg">{r.tip}</p>
              </Reveal>
            )}
            {product && (
              <Reveal className="mt-14">
                <p className="eyebrow text-ink-soft">Made with</p>
                <div className="mt-5 max-w-xs">
                  <ProductCard product={product} />
                </div>
              </Reveal>
            )}
          </section>
        </div>
      </article>

      <section aria-labelledby="more-title" className="border-t border-line bg-cream-50 py-20 md:py-28">
        <div className="container-site">
          <h2 id="more-title" className="text-[clamp(2rem,4vw,3rem)]">
            More recipes
          </h2>
          <ul className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {more.map(m => (
              <li key={m.slug}>
                <RecipeCard recipe={m} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
