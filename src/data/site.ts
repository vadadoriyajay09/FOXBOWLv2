/**
 * Home page content that is not product data. Everything marked TODO(client) is a placeholder
 * waiting for real details from Foxbowl.
 */

/* ------------------------------------------------------------------ contact */
export const CONTACT = {
  // TODO(client): real WhatsApp number (country code + number, digits only), email, phone, city
  whatsapp: '910000000000',
  whatsappMessage: 'Hi Foxbowl! I have a question about your makhana.',
  email: 'hello@foxbowl.in',
  phone: '+91 00000 00000',
  location: 'Bihar, India',
}

export const whatsappUrl = (text = CONTACT.whatsappMessage) => `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`

// TODO(client): real profile URLs
export const SOCIALS: { name: 'Instagram' | 'Facebook' | 'YouTube' | 'WhatsApp'; url: string }[] = [
  { name: 'Instagram', url: '#' },
  { name: 'Facebook', url: '#' },
  { name: 'YouTube', url: '#' },
  { name: 'WhatsApp', url: whatsappUrl() },
]

/* ------------------------------------------------------------------ makhana vs chips */
/**
 * Per 100g. Foxbowl values are from the pack's nutrition table (old site data).
 * Chips: typical salted potato chips (USDA FoodData Central, "potato chips, plain, salted",
 * rounded). TODO(client): confirm, or swap in values from a specific chips label.
 */
export const COMPARISON = {
  rows: [
    { label: 'Protein', unit: 'g', foxbowl: 14.2, chips: 6.6, better: 'higher' as const },
    { label: 'Fibre', unit: 'g', foxbowl: 8.8, chips: 3.1, better: 'higher' as const },
    { label: 'Energy', unit: 'kcal', foxbowl: 396, chips: 536, better: 'lower' as const },
  ],
  facts: [
    { label: 'How it is cooked', foxbowl: 'Slow-roasted in a kadai', chips: 'Deep-fried in oil' },
    { label: 'Palm oil', foxbowl: 'None', chips: 'Often used for frying' },
    { label: 'Gluten', foxbowl: 'Gluten free', chips: 'Depends on the brand' },
  ],
  note: 'Per 100g. Chips: typical salted potato chips. Foxbowl: from our pack.',
}

/* ------------------------------------------------------------------ about */
// TODO(client): founder names, roles, photos and a few lines each
export const FOUNDERS = [
  { name: 'Founder name', role: 'Co-founder', bio: 'A few lines about who they are, where they grew up and why makhana matters to them.', photo: null as string | null },
  { name: 'Founder name', role: 'Co-founder', bio: 'A few lines about their part in Foxbowl, from sourcing in Bihar to the recipes in every pack.', photo: null as string | null },
  { name: 'Team member', role: 'Sourcing & quality', bio: 'A few lines about working with the farming families who gather the seeds.', photo: null as string | null },
]

/* ------------------------------------------------------------------ testimonials */
// TODO(client): replace with real customer reviews (with permission). These are placeholders.
export const TESTIMONIALS = [
  { quote: 'Finally a crunchy evening snack I don’t feel guilty about. The cheese masala is addictive.', name: 'Customer name', place: 'City' },
  { quote: 'Light, crisp and not oily at all. My kids ask for it with their milk after school.', name: 'Customer name', place: 'City' },
  { quote: 'I keep a pack at my desk. 14g protein per 100g and it actually tastes good.', name: 'Customer name', place: 'City' },
  { quote: 'Perfect with chai. You can tell it is roasted, not fried.', name: 'Customer name', place: 'City' },
  { quote: 'Fresh, big makhana and the masala sachet means I can choose how spicy.', name: 'Customer name', place: 'City' },
  { quote: 'Ordered the pack of three and it was gone in a week. Ordering again.', name: 'Customer name', place: 'City' },
  { quote: 'My go-to snack on fasting days. Simple and filling.', name: 'Customer name', place: 'City' },
  { quote: 'Tastes homemade. Love that it comes straight from Bihar.', name: 'Customer name', place: 'City' },
]

/* ------------------------------------------------------------------ FAQ */
export const FAQ: { q: string; a: string }[] = [
  {
    q: 'What is makhana?',
    a: 'Makhana (fox nut, or lotus seed) is the seed of the Euryale ferox water lily. It grows in the still ponds of Bihar, where farmers gather the seeds by hand from the pond bed. The seeds are sun-dried and roasted until they pop into the light, crunchy puffs you know.',
  },
  {
    q: 'Is Foxbowl makhana fried?',
    a: 'Never. Every batch is slow-roasted in a kadai, not deep-fried, and we use no palm oil. That is why it stays light and crunchy without feeling oily.',
  },
  {
    q: 'How healthy is it? How much protein does it have?',
    a: 'Per 100g, Foxbowl makhana has 14.2g of protein, 8.8g of fibre and 396 kcal (from our pack’s nutrition table). It is a filling snack that keeps you going between meals. For specific dietary needs, check the full label and talk to your doctor or nutritionist.',
  },
  {
    q: 'Is it gluten free?',
    a: 'Yes. Makhana is naturally gluten free. Please read the ingredients on each flavour’s pack, especially the masala, if you are avoiding other allergens.',
  },
  {
    q: 'Which flavours do you make?',
    a: 'Four: Cheese, Peri Peri, Cream & Onion and Pudina (Mint). Each is seasoned with real spices, just enough to taste the makhana underneath.',
  },
  {
    q: 'How should I store an opened pack?',
    a: 'Close the zip tightly, or move the makhana into an airtight jar, and keep it in a cool, dry place away from sunlight. Makhana absorbs moisture from the air, so an open pack can lose its crunch. Best enjoyed within a few days of opening.',
  },
  {
    q: 'How long does a pack stay fresh?',
    a: 'Unopened, it stays fresh until the best-before date printed on the pack. If makhana ever turns a little soft, warm it in a dry pan for a minute or two and it crisps right back up.',
  },
  {
    q: 'Where do you ship, and how long does delivery take?',
    // TODO(client): confirm shipping coverage, timelines and direct-order details
    a: 'You can order Foxbowl across India through our listings on Amazon, Flipkart and Meesho. Delivery time depends on your PIN code and the marketplace, usually a few days. For bulk or gifting orders, message us on WhatsApp.',
  },
]

/* ------------------------------------------------------------------ product reviews */
// TODO(client): real reviews per product (with permission). Placeholders shown on every product page.
export const PRODUCT_REVIEWS = [
  { name: 'Customer name', place: 'City', rating: 5, title: 'Crunchy till the last piece', body: 'Big makhana, properly crisp and not oily. The pouch closes well so it stays fresh.' },
  { name: 'Customer name', place: 'City', rating: 5, title: 'My evening snack now', body: 'Light enough to have with chai and filling enough that I skip the biscuits.' },
  { name: 'Customer name', place: 'City', rating: 4, title: 'Great flavour', body: 'Seasoning is just right. I would love an even bigger pack.' },
]
