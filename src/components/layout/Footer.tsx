import { Link } from 'react-router'
import { CONTACT, SOCIALS } from '@/data/site'
import { FLAVOUR_LABELS, FLAVOURS } from '@/data/products'
import { SOCIAL_ICON } from '@/components/icons/SocialIcons'

const COLUMNS: { title: string; links: [string, string][] }[] = [
  { title: 'Shop', links: [['All makhana', '/shop'], ...FLAVOURS.map(f => [FLAVOUR_LABELS[f], `/shop?flavour=${f}`] as [string, string]), ['Combos', '/shop?size=combo']] },
  { title: 'Foxbowl', links: [['Our story', '/'], ['Why Foxbowl', '/#why-foxbowl'], ['Makhana vs chips', '/#makhana-vs-chips'], ['About us', '/#about'], ['Recipes', '/recipes']] },
  { title: 'Help', links: [['FAQ', '/#faq'], ['Contact', '/#contact'], ['Reviews', '/#reviews']] },
]

export function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="relative overflow-hidden bg-cocoa-900 text-cream-100">
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 100%, rgba(229,122,31,0.22), rgba(229,122,31,0) 70%)' }} />

      <div className="container-site relative grid gap-12 pt-20 pb-12 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="max-w-sm">
          <p className="font-display text-3xl leading-tight text-cream-50">From still water to your bowl.</p>
          <p className="mt-4 text-sm text-cream-200/70">Lotus seeds gathered by hand in Bihar, dried by the sun, roasted in a kadai and never fried.</p>
          <ul className="mt-7 flex gap-3" aria-label="Foxbowl on social media">
            {SOCIALS.map(s => {
              const Icon = SOCIAL_ICON[s.name]
              return (
                <li key={s.name}>
                  <a
                    href={s.url}
                    target={s.url.startsWith('http') ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    aria-label={s.name}
                    className="grid h-11 w-11 place-items-center rounded-full text-cream-100 ring-1 ring-cream-100/20 transition-[background-color,color,transform] duration-300 hover:-translate-y-0.5 hover:bg-fox-500 hover:text-cream-50 hover:ring-fox-500"
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                </li>
              )
            })}
          </ul>
        </div>

        {COLUMNS.map(col => (
          <nav key={col.title} aria-label={col.title}>
            <p className="eyebrow text-fox-300">{col.title}</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {col.links.map(([label, to]) => (
                <li key={label}>
                  <Link to={to} className="text-cream-200/80 transition-colors hover:text-cream-50">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="container-site relative grid gap-2 border-t border-cream-100/10 py-6 text-sm text-cream-200/70 sm:grid-cols-3">
        <a href={`mailto:${CONTACT.email}`} className="hover:text-cream-50">{CONTACT.email}</a>
        <a href={`tel:${CONTACT.phone.replace(/\s/g, '')}`} className="hover:text-cream-50 sm:text-center">{CONTACT.phone}</a>
        <p className="sm:text-right">{CONTACT.location}</p>
      </div>

      {/* big outlined wordmark */}
      <div aria-hidden className="pointer-events-none relative select-none px-4">
        <p
          className="text-center font-display font-semibold leading-[0.8] tracking-tight text-transparent"
          style={{ fontSize: 'clamp(4rem, 21vw, 22rem)', WebkitTextStroke: '1.5px color-mix(in oklab, var(--color-fox-300) 70%, transparent)' }}
        >
          FOXBOWL
        </p>
      </div>

      <div className="container-site relative flex flex-col gap-2 border-t border-cream-100/10 py-6 text-xs text-cream-200/60 md:flex-row md:justify-between">
        <p>© {year} Foxbowl. All rights reserved.</p>
        <p>हर दाने में माँ का प्यार</p>
      </div>
    </footer>
  )
}
