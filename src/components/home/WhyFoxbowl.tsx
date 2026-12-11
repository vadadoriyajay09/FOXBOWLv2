import classic from '@/assets/story/lifestyle-classic.webp'
import classicSq from '@/assets/story/square/lifestyle-classic.webp'
import cheese from '@/assets/story/lifestyle-cheese.webp'
import cheeseSq from '@/assets/story/square/lifestyle-cheese.webp'
import extra from '@/assets/story/lifestyle-extra.webp'
import harvest from '@/assets/story/harvest.webp'
import drying from '@/assets/story/drying.webp'
import kadai from '@/assets/story/kadai.webp'
import { FLAVOUR_LABELS, FLAVOURS } from '@/data/products'
import { Reveal, SectionHeading } from './Reveal'

const flavourList = FLAVOURS.map(f => FLAVOUR_LABELS[f].replace(/ \(.*\)$/, ''))

interface Item {
  img: string
  square?: string
  alt: string
  kicker: string
  title: string
  body: string
  /** bento size on desktop */
  span: string
  position?: string
}

const ITEMS: Item[] = [
  {
    img: extra,
    alt: 'Seasoned makhana in a ceramic bowl next to a cup of chai',
    kicker: '14g protein per 100g',
    title: 'A snack that actually fills you up',
    body: '14.2g protein and 8.8g fibre in every 100g, so one bowl carries you to dinner.',
    span: 'md:col-span-2 md:row-span-2',
  },
  {
    img: kadai,
    alt: 'White makhana in an iron kadai over a wood fire',
    kicker: 'Roasted, never fried',
    title: 'Popped in a kadai',
    body: 'Slow-roasted in small batches. No deep frying, no palm oil.',
    span: 'md:col-span-1',
    position: '35% 60%',
  },
  {
    img: harvest,
    alt: 'A farmer’s hands holding freshly gathered black makhana seeds above the pond',
    kicker: 'From Bihar',
    title: 'Gathered by hand',
    body: 'Seeds collected from the pond bed by farming families in Bihar.',
    span: 'md:col-span-1',
    position: '55% 45%',
  },
  {
    img: cheese,
    square: cheeseSq,
    alt: 'A bowl of masala makhana with spices scattered on the table',
    kicker: 'Four flavours',
    title: 'Real spices, just enough',
    body: `${flavourList.slice(0, -1).join(', ')} and ${flavourList[flavourList.length - 1]}. You still taste the makhana.`,
    span: 'md:col-span-1',
  },
  {
    img: drying,
    alt: 'Black makhana seeds drying on a woven bamboo mat in the sun',
    kicker: 'Sun-dried',
    title: 'Two to three days in the sun',
    body: 'Dried slowly the traditional way before roasting, for a cleaner crunch.',
    span: 'md:col-span-1',
  },
  {
    img: classic,
    square: classicSq,
    alt: 'A bowl of plain roasted makhana beside a cup of chai on a sunlit table',
    kicker: 'Gluten free',
    title: 'Made for your chai break',
    body: 'Naturally gluten free and light. Tea-time, desk drawer or fasting day.',
    span: 'md:col-span-2',
  },
]

/** Six reasons, bento grid. Photos zoom gently on hover; copy sits on a soft gradient. */
export function WhyFoxbowl() {
  return (
    <section id="why-foxbowl" aria-labelledby="why-title" className="bg-cream-50 py-24 md:py-32">
      <div className="container-site">
        <SectionHeading id="why-title" eyebrow="Why Foxbowl" title={<>From the pond to your bowl, <em className="text-fox-600">nothing in between</em>.</>} />
        <ul className="mt-14 grid auto-rows-[minmax(300px,auto)] gap-4 md:grid-cols-4 md:auto-rows-[290px] md:gap-5">
          {ITEMS.map((item, i) => (
            <Reveal as="li" key={item.title} delay={(i % 3) * 0.08} className={`group relative isolate overflow-hidden rounded-[1.75rem] ${item.span}`}>
              <picture>
                {item.square && <source media="(max-width: 767px)" srcSet={item.square} />}
                <img
                  src={item.img}
                  alt={item.alt}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-[1.4s] ease-soft group-hover:scale-[1.05]"
                  style={{ objectPosition: item.position }}
                />
              </picture>
              <div aria-hidden className="absolute inset-0 -z-10" style={{ background: 'linear-gradient(0deg, rgba(27,16,11,0.82) 0%, rgba(27,16,11,0.35) 45%, rgba(27,16,11,0) 75%)' }} />
              <div className="flex h-full flex-col justify-end p-6 md:p-7">
                <p className="eyebrow text-fox-300">{item.kicker}</p>
                <h3 className="mt-2 text-2xl leading-tight text-cream-50 md:text-[1.7rem]">{item.title}</h3>
                <p className="mt-2 max-w-md text-sm text-cream-100/85 md:text-base">{item.body}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}
