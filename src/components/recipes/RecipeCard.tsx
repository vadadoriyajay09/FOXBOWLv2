import { Link } from 'react-router'
import { RECIPE_CATEGORY_LABELS, type Recipe, type RecipeCategory } from '@/data/recipes'
import m1 from '@/assets/cutouts/makhana-1.webp'
import m2 from '@/assets/cutouts/makhana-2.webp'
import m3 from '@/assets/cutouts/makhana-3.webp'
import m4 from '@/assets/cutouts/makhana-4.webp'

const TINT: Record<RecipeCategory, [string, string]> = {
  snack: ['#fde2c3', '#f4a85e'],
  breakfast: ['#f8ebcc', '#e3b04f'],
  fasting: ['#e6f0d4', '#9cc94a'],
  dessert: ['#f6dfe3', '#dd8fa0'],
}
const CUTOUTS = [m1, m2, m3, m4]

/** Recipe cover: the real photo when there is one, otherwise makhana cutouts on the category colour. */
export function RecipeArt({ recipe, className = '', priority = false }: { recipe: Recipe; className?: string; priority?: boolean }) {
  if (recipe.image) return <img src={recipe.image} alt="" loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} decoding="async" className={`h-full w-full object-cover ${className}`} />
  const [a, b] = TINT[recipe.category]
  const seed = recipe.slug.length
  return (
    <div aria-hidden className={`relative h-full w-full overflow-hidden ${className}`} style={{ background: `radial-gradient(circle at 30% 25%, ${a}, ${b})` }}>
      {[0, 1, 2].map(i => (
        <img
          key={i}
          src={CUTOUTS[(seed + i) % 4]}
          alt=""
          loading={priority ? 'eager' : 'lazy'}
          className="absolute drop-shadow-[0_18px_20px_rgba(92,52,39,0.3)] transition-transform duration-700 ease-soft group-hover:scale-110"
          style={{ width: ['46%', '30%', '24%'][i], left: ['30%', '8%', '66%'][i], top: ['26%', '12%', '58%'][i], rotate: `${[(seed * 17) % 40, -20, 25][i]}deg` }}
        />
      ))}
    </div>
  )
}

export function RecipeCard({ recipe: r, priority = false }: { recipe: Recipe; priority?: boolean }) {
  return (
    <Link to={`/recipes/${r.slug}`} className="group block">
      <div className="aspect-[4/3] overflow-hidden rounded-[1.75rem] shadow-[0_30px_60px_-45px_rgba(92,52,39,0.6)]">
        <div className="h-full w-full transition-transform duration-[1.2s] ease-soft group-hover:scale-[1.04]">
          <RecipeArt recipe={r} priority={priority} />
        </div>
      </div>
      <p className="eyebrow mt-5 text-fox-600">
        {RECIPE_CATEGORY_LABELS[r.category]} · {r.minutes} min
      </p>
      <h3 className="mt-2 text-2xl leading-tight transition-colors group-hover:text-fox-600">{r.title}</h3>
      <p className="mt-2 text-ink-soft">{r.summary}</p>
    </Link>
  )
}
