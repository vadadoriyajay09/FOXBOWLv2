import { useSearchParams } from 'react-router'
import { AnimatePresence, m, useReducedMotion } from 'framer-motion'
import { RECIPE_CATEGORIES, RECIPE_CATEGORY_LABELS, recipes, type RecipeCategory } from '@/data/recipes'
import { PageIntro } from '@/components/PageIntro'
import { RecipeCard } from '@/components/recipes/RecipeCard'
import { usePageMeta } from '@/lib/meta'

export function RecipesPage() {
  const [params, setParams] = useSearchParams()
  const reduced = useReducedMotion()
  usePageMeta('Makhana recipes', 'Easy recipes with Foxbowl makhana: chai-time snacks, breakfast bowls, fasting trail mix, kheer and jaggery bites. Scale servings and tick off ingredients.')
  const raw = params.get('category')
  const category = RECIPE_CATEGORIES.includes(raw as RecipeCategory) ? (raw as RecipeCategory) : null
  const list = category ? recipes.filter(r => r.category === category) : recipes

  const tabs: { id: RecipeCategory | null; label: string; count: number }[] = [
    { id: null, label: 'All', count: recipes.length },
    ...RECIPE_CATEGORIES.map(c => ({ id: c, label: RECIPE_CATEGORY_LABELS[c], count: recipes.filter(r => r.category === c).length })),
  ]

  return (
    <>
      <PageIntro eyebrow="Recipes" title={<>Little ways to <em className="text-fox-600">love makhana</em>.</>}>
        Quick snacks, fasting favourites and slow Sunday desserts, all made with Foxbowl.
      </PageIntro>

      <section className="container-site pb-28" aria-label="Recipes">
        <div className="-mx-5 overflow-x-auto px-5 pb-2" role="tablist" aria-label="Recipe category">
          <div className="flex w-max gap-2">
            {tabs.map(t => {
              const on = t.id === category
              return (
                <button
                  key={t.label}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setParams(t.id ? { category: t.id } : {}, { replace: true, preventScrollReset: true })}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium ring-1 transition-colors ${on ? 'bg-ink text-cream-50 ring-ink' : 'bg-cream-50 ring-line hover:ring-ink/40'}`}
                >
                  {t.label}
                  <span className={`text-xs ${on ? 'text-cream-200/70' : 'text-ink-soft'}`}>{t.count}</span>
                </button>
              )
            })}
          </div>
        </div>

        <h2 className="sr-only">{category ? RECIPE_CATEGORY_LABELS[category] : 'All'} recipes</h2>
        <m.ul layout={!reduced} className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((r, i) => (
              <m.li
                key={r.slug}
                layout={!reduced}
                initial={{ opacity: 0, y: reduced ? 0 : 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <RecipeCard recipe={r} priority={i < 3} />
              </m.li>
            ))}
          </AnimatePresence>
        </m.ul>
      </section>
    </>
  )
}
