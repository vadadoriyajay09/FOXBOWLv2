import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Flavour } from '@/data/products'

/** A product SKU, or a build-your-combo bundle (slug 'build-your-combo' + chosen flavours). */
export interface CartLine {
  /** slug for SKUs; 'combo:cheese+pudina+…' for bundles, so identical bundles stack */
  id: string
  slug: string
  qty: number
  combo?: Flavour[]
}

export const COMBO_SLUG = 'build-your-combo'
export const MAX_QTY = 20

interface CartState {
  lines: CartLine[]
  isOpen: boolean
  /** last line added, for the drawer's "Added" highlight */
  lastAdded: string | null
  add: (slug: string, qty?: number) => void
  addCombo: (flavours: Flavour[], qty?: number) => void
  setQty: (id: string, qty: number) => void
  remove: (id: string) => void
  clear: () => void
  open: () => void
  close: () => void
}

const clamp = (n: number) => Math.max(0, Math.min(MAX_QTY, Math.round(n)))

function upsert(lines: CartLine[], line: CartLine): CartLine[] {
  const existing = lines.find(l => l.id === line.id)
  return existing ? lines.map(l => (l.id === line.id ? { ...l, qty: clamp(l.qty + line.qty) } : l)) : [...lines, { ...line, qty: clamp(line.qty) }]
}

export const useCart = create<CartState>()(
  persist(
    set => ({
      lines: [],
      isOpen: false,
      lastAdded: null,
      add: (slug, qty = 1) => set(s => ({ lines: upsert(s.lines, { id: slug, slug, qty }), lastAdded: slug })),
      addCombo: (flavours, qty = 1) => {
        const id = `combo:${flavours.join('+')}`
        set(s => ({ lines: upsert(s.lines, { id, slug: COMBO_SLUG, qty, combo: flavours }), lastAdded: id }))
      },
      setQty: (id, qty) => set(s => ({ lines: clamp(qty) <= 0 ? s.lines.filter(l => l.id !== id) : s.lines.map(l => (l.id === id ? { ...l, qty: clamp(qty) } : l)) })),
      remove: id => set(s => ({ lines: s.lines.filter(l => l.id !== id) })),
      clear: () => set({ lines: [] }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false, lastAdded: null }),
    }),
    {
      name: 'foxbowl-cart',
      version: 1,
      partialize: s => ({ lines: s.lines }),
      // v0 lines were { slug, qty }
      migrate: (persisted, version) => {
        const state = persisted as { lines?: Partial<CartLine>[] }
        if (version < 1 && state?.lines) state.lines = state.lines.filter(l => l.slug).map(l => ({ id: l.slug!, slug: l.slug!, qty: l.qty ?? 1 }))
        return state as CartState
      },
    },
  ),
)

export const useCartCount = () => useCart(s => s.lines.reduce((n, l) => n + l.qty, 0))
