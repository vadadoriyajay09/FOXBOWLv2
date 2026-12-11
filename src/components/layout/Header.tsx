import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { AnimatePresence, m } from 'framer-motion'
import logo from '@/assets/brand/logo.webp'
import { useCart, useCartCount } from '@/store/cart'
import { useUi } from '@/store/ui'

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/shop', label: 'Shop' },
  { to: '/recipes', label: 'Recipes' },
]

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const count = useCartCount()
  const openCart = useCart(s => s.open)
  const storyActive = useUi(s => s.storyActive)
  const storyTone = useUi(s => s.storyTone)
  const solid = (scrolled && !storyActive) || menuOpen
  // over a dark story scene the transparent header switches to light text
  const onDark = storyActive && storyTone === 'dark' && !solid
  const { pathname } = useLocation()

  useEffect(() => setMenuOpen(false), [pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `relative text-sm font-medium transition-colors hover:text-fox-500 ${isActive ? (onDark ? 'text-fox-300' : 'text-fox-600') : ''}`

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter,color] duration-500 ease-soft ${
        solid ? 'bg-cream-100/85 shadow-[0_1px_0_var(--color-line)] backdrop-blur-md' : 'bg-transparent'
      } ${onDark ? 'text-cream-50' : 'text-ink'}`}
    >
      <div className="container-site flex h-16 items-center justify-between md:h-20">
        <Link to="/" aria-label="Foxbowl home" className="flex items-center gap-2">
          <img src={logo} alt="Foxbowl" width={56} height={51} className="h-11 w-auto md:h-14" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-10 md:flex">
          {NAV.map(n => (
            <NavLink key={n.to} to={n.to} end={n.end} className={linkClass}>
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openCart}
            className={`relative grid h-11 w-11 place-items-center rounded-full transition-colors ${onDark ? 'hover:bg-cream-50/15' : 'hover:bg-cream-200'}`}
            aria-label={`Open cart, ${count} item${count === 1 ? '' : 's'}`}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <path d="M5 8h14l-1.2 11.1a2 2 0 0 1-2 1.9H8.2a2 2 0 0 1-2-1.9L5 8Z" />
              <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
            </svg>
            {count > 0 && (
              <span className="absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-fox-500 px-1 text-[11px] font-semibold text-ink">
                {count}
              </span>
            )}
          </button>
          <Link to="/shop" className="btn btn-primary hidden md:inline-flex">
            Shop now
          </Link>
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full md:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(v => !v)}
          >
            <span className="relative block h-3 w-5">
              <span className={`absolute left-0 top-0 h-[1.5px] w-5 bg-current transition-transform duration-300 ${menuOpen ? 'translate-y-[5px] rotate-45' : ''}`} />
              <span className={`absolute bottom-0 left-0 h-[1.5px] w-5 bg-current transition-transform duration-300 ${menuOpen ? '-translate-y-[5px] -rotate-45' : ''}`} />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <m.nav
            aria-label="Mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-line md:hidden"
          >
            <ul className="container-site flex flex-col gap-1 py-6">
              {NAV.map(n => (
                <li key={n.to}>
                  <NavLink to={n.to} end={n.end} className="block py-2 font-display text-3xl">
                    {n.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </m.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
