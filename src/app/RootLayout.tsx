import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { CartDrawer } from '@/components/layout/CartDrawer'
import { destroyLenis, initLenis, scrollToHash, scrollToTop } from '@/lib/lenis'
import { refreshTriggers } from '@/lib/scrollSync'

export function RootLayout() {
  const { pathname, hash, state } = useLocation()
  const keepScroll = (state as { keepScroll?: boolean } | null)?.keepScroll

  useEffect(() => {
    initLenis()
    return destroyLenis
  }, [])

  // New page: jump to top and let ScrollTrigger re-measure once the new DOM has painted.
  useEffect(() => {
    if (!keepScroll) scrollToTop()
    const id = requestAnimationFrame(() => refreshTriggers())
    return () => cancelAnimationFrame(id)
  }, [pathname])

  // "/#faq" links: scroll to the section once the page (and its pinned story spacer) has laid out.
  useEffect(() => {
    if (!hash) return
    // first pass once the page has rendered, then a correction after the story pin and images settle
    const go = (immediate: boolean) => {
      refreshTriggers()
      scrollToHash(hash, immediate)
    }
    const t1 = setTimeout(() => go(false), 150)
    const t2 = setTimeout(() => go(true), 1600)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [pathname, hash])

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-cream-50">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </>
  )
}
