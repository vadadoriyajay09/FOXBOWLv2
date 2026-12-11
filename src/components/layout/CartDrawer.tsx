import { useEffect, useRef } from 'react'
import { AnimatePresence, m, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router'
import { useCart, MAX_QTY } from '@/store/cart'
import { formatPrice } from '@/data/products'
import { cartTotals, whatsappOrderUrl } from '@/lib/cartLine'
import { getLenis } from '@/lib/lenis'
import { WhatsAppIcon } from '@/components/icons/SocialIcons'
import makhana from '@/assets/cutouts/makhana-3.webp'

/** Slide-in cart. Escape / backdrop closes; focus moves in and returns to the opener. */
export function CartDrawer() {
  const { lines, isOpen, close, setQty, remove, lastAdded } = useCart()
  const reduced = useReducedMotion()
  const closeRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLElement>(null)
  const { views, subtotal, allPriced } = cartTotals(lines)
  const count = lines.reduce((n, l) => n + l.qty, 0)

  useEffect(() => {
    if (!isOpen) return
    const opener = document.activeElement as HTMLElement | null
    getLenis()?.stop()
    document.documentElement.style.overflow = 'hidden'
    const t = setTimeout(() => closeRef.current?.focus(), 50)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      // keep Tab inside the drawer
      if (e.key === 'Tab' && panelRef.current) {
        const f = panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
        if (!f.length) return
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) (e.preventDefault(), last.focus())
        else if (!e.shiftKey && document.activeElement === last) (e.preventDefault(), first.focus())
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
      getLenis()?.start()
      opener?.focus?.()
    }
  }, [isOpen, close])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <m.div className="fixed inset-0 z-[60] bg-kadai-900/45 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />
          <m.aside
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            data-lenis-prevent
            className="fixed inset-y-0 right-0 z-[61] flex w-full max-w-[440px] flex-col bg-cream-50 shadow-[-30px_0_80px_-30px_rgba(27,16,11,0.5)] sm:rounded-l-[2rem]"
            initial={reduced ? { opacity: 0 } : { x: '100%' }}
            animate={reduced ? { opacity: 1 } : { x: 0 }}
            exit={reduced ? { opacity: 0 } : { x: '100%' }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <header className="flex items-center justify-between px-6 pt-6 pb-4 md:px-8">
              <div>
                <h2 id="cart-title" className="text-3xl">Your bowl</h2>
                <p className="mt-0.5 text-sm text-ink-soft">{count ? `${count} item${count === 1 ? '' : 's'}` : 'Nothing here yet'}</p>
              </div>
              <button ref={closeRef} type="button" onClick={close} className="grid h-11 w-11 place-items-center rounded-full ring-1 ring-line transition-colors hover:bg-cream-200" aria-label="Close cart">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-6 md:px-8">
              {views.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center pb-16 text-center">
                  <img src={makhana} alt="" aria-hidden className="w-32 rotate-12 drop-shadow-[0_20px_25px_rgba(92,52,39,0.25)]" />
                  <p className="mt-6 font-display text-2xl">Your bowl is empty.</p>
                  <p className="mt-2 max-w-xs text-ink-soft">Four flavours, roasted in a kadai and never fried. Pick one to start.</p>
                </div>
              ) : (
                <ul className="divide-y divide-line border-t border-line">
                  <AnimatePresence initial={false}>
                    {views.map(({ line, view }) => (
                      <m.li
                        key={line.id}
                        layout={!reduced}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className={`flex gap-4 py-5 transition-colors ${lastAdded === line.id ? 'bg-fox-50/60' : ''}`}>
                          <Link to={view.href} onClick={close} className="shrink-0">
                            <img src={view.image} alt="" className="h-24 w-20 rounded-2xl bg-cream-200 object-contain p-2" />
                          </Link>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-3">
                              <Link to={view.href} onClick={close} className="font-medium leading-snug hover:text-fox-600">
                                {view.title}
                              </Link>
                              {lastAdded === line.id && <span className="shrink-0 rounded-full bg-fox-500 px-2 py-0.5 text-[11px] font-semibold text-ink">Added</span>}
                            </div>
                            <p className="mt-0.5 text-sm text-ink-soft">{view.subtitle}</p>
                            <div className="mt-3 flex items-center justify-between gap-3">
                              <div className="flex items-center rounded-full ring-1 ring-line">
                                <button type="button" className="grid h-9 w-9 place-items-center rounded-full hover:bg-cream-200" onClick={() => setQty(line.id, line.qty - 1)} aria-label={`One less ${view.title}`}>
                                  −
                                </button>
                                <span className="w-7 text-center text-sm tabular-nums" aria-live="polite">
                                  {line.qty}
                                </span>
                                <button type="button" disabled={line.qty >= MAX_QTY} className="grid h-9 w-9 place-items-center rounded-full hover:bg-cream-200 disabled:opacity-40" onClick={() => setQty(line.id, line.qty + 1)} aria-label={`One more ${view.title}`}>
                                  +
                                </button>
                              </div>
                              <p className="text-sm font-semibold">{view.price != null ? formatPrice(view.price * line.qty) : 'Price soon'}</p>
                            </div>
                            <button type="button" className="mt-2 text-xs text-ink-soft underline-offset-2 hover:text-fox-600 hover:underline" onClick={() => remove(line.id)}>
                              Remove
                            </button>
                          </div>
                        </div>
                      </m.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            <footer className="border-t border-line bg-cream-100/70 px-6 pt-5 pb-6 md:px-8">
              {views.length > 0 ? (
                <>
                  <div className="flex items-baseline justify-between">
                    <p className="text-ink-soft">Subtotal</p>
                    <p className="font-display text-2xl">{subtotal != null ? formatPrice(subtotal) : 'Prices coming soon'}</p>
                  </div>
                  <p className="mt-1 text-xs text-ink-soft">
                    {allPriced ? 'Delivery is worked out on WhatsApp.' : 'We will confirm prices and delivery with you on WhatsApp.'}
                  </p>
                  <a href={whatsappOrderUrl(lines)} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-4 w-full justify-center">
                    <WhatsAppIcon className="h-5 w-5" /> Order on WhatsApp
                  </a>
                  <button type="button" onClick={close} className="mt-2 w-full py-2 text-sm text-ink-soft hover:text-fox-600">
                    Continue shopping
                  </button>
                </>
              ) : (
                <Link to="/shop" onClick={close} className="btn btn-primary w-full justify-center">
                  Browse the shop
                </Link>
              )}
            </footer>
          </m.aside>
        </>
      )}
    </AnimatePresence>
  )
}
