import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { type Part } from '../data/constants'

export type CartLine = { part: Part; qty: number }

type CartContextValue = {
  lines: CartLine[]
  count: number
  subtotal: number
  add: (part: Part) => void
  remove: (id: string) => void
  clear: () => void
  isOpen: boolean
  setOpen: (open: boolean) => void
}

const CartContext = createContext<CartContextValue | null>(null)
const STORAGE_KEY = 'gar-cart'

function readStoredLines(): CartLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (l: unknown): l is CartLine =>
        typeof l === 'object' && l !== null && 'part' in l && 'qty' in l,
    )
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(readStoredLines)
  const [isOpen, setOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
    } catch {
      // localStorage indisponible : le panier reste en mémoire
    }
  }, [lines])

  const add = useCallback((part: Part) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.part.id === part.id)
      if (existing) {
        return prev.map((l) =>
          l.part.id === part.id ? { ...l, qty: l.qty + 1 } : l,
        )
      }
      return [...prev, { part, qty: 1 }]
    })
    setOpen(true)
  }, [])

  const remove = useCallback((id: string) => {
    setLines((prev) => prev.filter((l) => l.part.id !== id))
  }, [])

  const clear = useCallback(() => setLines([]), [])

  const value = useMemo<CartContextValue>(() => {
    const count = lines.reduce((sum, l) => sum + l.qty, 0)
    const subtotal = lines.reduce((sum, l) => sum + l.qty * (l.part.price ?? 0), 0)
    return { lines, count, subtotal, add, remove, clear, isOpen, setOpen }
  }, [lines, add, remove, clear, isOpen])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart doit être utilisé dans CartProvider')
  return ctx
}
