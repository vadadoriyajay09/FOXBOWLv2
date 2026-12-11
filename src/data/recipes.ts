/**
 * Recipes made with Foxbowl makhana. TODO(client): approve or replace; real photos welcome.
 * Quantities are for `servings`; the detail page scales them.
 */
import type { Flavour } from './products'
import lifestyleClassic from '@/assets/story/square/lifestyle-classic.webp'
import lifestyleCheese from '@/assets/story/square/lifestyle-cheese.webp'

export type RecipeCategory = 'snack' | 'breakfast' | 'fasting' | 'dessert'

export interface Ingredient {
  item: string
  qty: number
  unit: string
  /** false for "to taste" items that should not scale */
  scales?: boolean
}

export interface Recipe {
  slug: string
  title: string
  summary: string
  category: RecipeCategory
  minutes: number
  servings: number
  difficulty: 'Easy' | 'Medium'
  /** which Foxbowl flavour works best (links to the product page) */
  flavour?: Flavour
  /** real photo if one matches; otherwise the card draws makhana art */
  image?: string
  ingredients: Ingredient[]
  steps: string[]
  tip?: string
}

export const recipes: Recipe[] = [
  {
    slug: 'chai-time-masala-makhana',
    title: 'Chai-time Masala Makhana',
    summary: 'Foxbowl makhana tossed in ghee with curry leaves and chaat masala. Ready before the chai boils.',
    category: 'snack',
    minutes: 10,
    servings: 2,
    difficulty: 'Easy',
    flavour: 'cheese',
    image: lifestyleClassic,
    ingredients: [
      { item: 'Foxbowl roasted makhana', qty: 50, unit: 'g' },
      { item: 'Ghee', qty: 1, unit: 'tsp' },
      { item: 'Curry leaves', qty: 8, unit: '' },
      { item: 'Chaat masala', qty: 0.5, unit: 'tsp' },
      { item: 'Salt', qty: 0, unit: 'to taste', scales: false },
    ],
    steps: [
      'Warm the ghee in a pan on low heat and let the curry leaves crackle.',
      'Add the makhana and toss for 2 minutes so every piece gets a little ghee.',
      'Take off the heat, sprinkle the chaat masala and a pinch of salt, and serve with chai.',
    ],
    tip: 'Keep the heat low. Makhana is already roasted; you are only warming it.',
  },
  {
    slug: 'cheesy-makhana-movie-bowl',
    title: 'Cheesy Makhana Movie Bowl',
    summary: 'Cheese makhana with butter, oregano and chilli flakes. The popcorn swap for movie night.',
    category: 'snack',
    minutes: 5,
    servings: 2,
    difficulty: 'Easy',
    flavour: 'cheese',
    image: lifestyleCheese,
    ingredients: [
      { item: 'Foxbowl Cheese makhana', qty: 60, unit: 'g' },
      { item: 'Butter', qty: 1, unit: 'tsp' },
      { item: 'Dried oregano', qty: 0.5, unit: 'tsp' },
      { item: 'Chilli flakes', qty: 0.25, unit: 'tsp' },
    ],
    steps: [
      'Melt the butter in a wide pan on low heat.',
      'Add the makhana with the Cheese Mania Masala sachet and toss for a minute.',
      'Finish with oregano and chilli flakes. Eat warm.',
    ],
  },
  {
    slug: 'peri-peri-makhana-chaat',
    title: 'Peri Peri Makhana Chaat',
    summary: 'Crunchy peri peri makhana with onion, tomato, coriander and a squeeze of lime.',
    category: 'snack',
    minutes: 10,
    servings: 2,
    difficulty: 'Easy',
    flavour: 'peri-peri',
    ingredients: [
      { item: 'Foxbowl Peri Peri makhana', qty: 50, unit: 'g' },
      { item: 'Onion, finely chopped', qty: 0.5, unit: '' },
      { item: 'Tomato, seeds removed, chopped', qty: 1, unit: '' },
      { item: 'Fresh coriander, chopped', qty: 2, unit: 'tbsp' },
      { item: 'Lime', qty: 0.5, unit: '' },
      { item: 'Sev (optional)', qty: 2, unit: 'tbsp' },
    ],
    steps: [
      'Mix the onion, tomato and coriander in a bowl.',
      'Add the makhana just before serving so it stays crunchy.',
      'Squeeze over the lime, top with sev and serve straight away.',
    ],
    tip: 'Mix only when you are ready to eat; wet ingredients soften makhana quickly.',
  },
  {
    slug: 'makhana-yogurt-breakfast-bowl',
    title: 'Makhana Yogurt Breakfast Bowl',
    summary: 'Thick curd, honey, fruit and a handful of lightly crushed makhana for crunch.',
    category: 'breakfast',
    minutes: 5,
    servings: 1,
    difficulty: 'Easy',
    ingredients: [
      { item: 'Thick curd or Greek yogurt', qty: 150, unit: 'g' },
      { item: 'Foxbowl roasted makhana, lightly crushed', qty: 20, unit: 'g' },
      { item: 'Banana or seasonal fruit, sliced', qty: 0.5, unit: 'cup' },
      { item: 'Honey', qty: 1, unit: 'tsp' },
      { item: 'Chia or flax seeds', qty: 1, unit: 'tsp' },
    ],
    steps: ['Spoon the curd into a bowl.', 'Top with the fruit, seeds and crushed makhana.', 'Drizzle with honey and eat right away.'],
  },
  {
    slug: 'pudina-makhana-raita',
    title: 'Pudina Makhana Raita',
    summary: 'Cool mint raita with pudina makhana stirred in at the last second.',
    category: 'breakfast',
    minutes: 10,
    servings: 3,
    difficulty: 'Easy',
    flavour: 'pudina',
    ingredients: [
      { item: 'Curd, whisked', qty: 300, unit: 'g' },
      { item: 'Foxbowl Pudina makhana', qty: 30, unit: 'g' },
      { item: 'Cucumber, grated', qty: 0.5, unit: '' },
      { item: 'Roasted cumin powder', qty: 0.5, unit: 'tsp' },
      { item: 'Salt', qty: 0, unit: 'to taste', scales: false },
    ],
    steps: ['Squeeze the grated cucumber and mix it into the curd.', 'Season with cumin and salt.', 'Stir in the makhana just before serving.'],
  },
  {
    slug: 'vrat-makhana-trail-mix',
    title: 'Vrat Makhana Trail Mix',
    summary: 'A fasting-friendly jar of makhana, peanuts, raisins and sendha namak.',
    category: 'fasting',
    minutes: 15,
    servings: 4,
    difficulty: 'Easy',
    ingredients: [
      { item: 'Foxbowl roasted makhana', qty: 80, unit: 'g' },
      { item: 'Roasted peanuts', qty: 50, unit: 'g' },
      { item: 'Raisins', qty: 30, unit: 'g' },
      { item: 'Ghee', qty: 1, unit: 'tsp' },
      { item: 'Sendha namak (rock salt)', qty: 0.5, unit: 'tsp' },
    ],
    steps: [
      'Warm the ghee and toss the peanuts in it for 2 minutes.',
      'Add the makhana and raisins and toss for another minute.',
      'Season with sendha namak, cool fully and store in an airtight jar.',
    ],
    tip: 'Check that your Foxbowl flavour suits your fast; plain salted makhana with sendha namak is the safest choice.',
  },
  {
    slug: 'makhana-kheer',
    title: 'Makhana Kheer',
    summary: 'Slow-simmered milk, crushed makhana, cardamom and a little jaggery.',
    category: 'dessert',
    minutes: 35,
    servings: 4,
    difficulty: 'Medium',
    ingredients: [
      { item: 'Foxbowl roasted makhana', qty: 80, unit: 'g' },
      { item: 'Full-cream milk', qty: 1, unit: 'L' },
      { item: 'Jaggery, grated', qty: 60, unit: 'g' },
      { item: 'Green cardamom, crushed', qty: 3, unit: 'pods' },
      { item: 'Chopped pistachios', qty: 1, unit: 'tbsp' },
    ],
    steps: [
      'Lightly crush half of the makhana; keep the rest whole.',
      'Simmer the milk until it reduces by a third, stirring often so it does not catch.',
      'Add all the makhana and the cardamom and cook for 10 minutes.',
      'Turn off the heat. Once it has cooled a little, stir in the jaggery so the milk does not split.',
      'Serve warm or chilled with pistachios on top.',
    ],
    tip: 'Use plain makhana for kheer; brush off any masala if you only have a flavoured pack.',
  },
  {
    slug: 'makhana-chikki-bites',
    title: 'Makhana Jaggery Bites',
    summary: 'Crunchy makhana bound in melted jaggery and sesame, cut into small squares.',
    category: 'dessert',
    minutes: 25,
    servings: 6,
    difficulty: 'Medium',
    ingredients: [
      { item: 'Foxbowl roasted makhana', qty: 60, unit: 'g' },
      { item: 'Jaggery', qty: 120, unit: 'g' },
      { item: 'Sesame seeds', qty: 2, unit: 'tbsp' },
      { item: 'Ghee', qty: 1, unit: 'tsp' },
    ],
    steps: [
      'Grease a plate or tray with a little ghee.',
      'Melt the jaggery with the ghee on low heat until it bubbles and thickens (about 5 minutes).',
      'Stir in the makhana and sesame quickly so everything is coated.',
      'Press onto the plate, let it set for 5 minutes and cut into squares while still warm.',
    ],
    tip: 'Drop a little jaggery into cold water: if it snaps, it is ready.',
  },
]

export const RECIPE_CATEGORY_LABELS: Record<RecipeCategory, string> = {
  snack: 'Snacks',
  breakfast: 'Breakfast',
  fasting: 'Fasting',
  dessert: 'Desserts',
}
export const RECIPE_CATEGORIES = Object.keys(RECIPE_CATEGORY_LABELS) as RecipeCategory[]

export const getRecipe = (slug: string) => recipes.find(r => r.slug === slug)

/** Recipes for a flavour first, then any others, up to `n`. */
export const recipesFor = (flavour: Flavour, n = 3) => [...recipes.filter(r => r.flavour === flavour), ...recipes.filter(r => r.flavour !== flavour)].slice(0, n)
