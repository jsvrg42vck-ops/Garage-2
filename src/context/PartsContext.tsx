import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { type Part } from '../data/constants'
import { deletePart, fetchParts, savePart } from '../lib/api'

type PartsContextValue = {
  parts: Part[]
  loading: boolean
  refresh: () => void
  persistPart: (part: Part) => Promise<void>
  removePart: (id: string) => Promise<void>
}

const PartsContext = createContext<PartsContextValue | null>(null)

export function PartsProvider({ children }: { children: ReactNode }) {
  const [parts, setParts] = useState<Part[]>([])
  const [loading, setLoading] = useState(true)
  const [tick, setTick] = useState(0)

  const refresh = () => setTick((t) => t + 1)

  useEffect(() => {
    let cancelled = false
    fetchParts()
      .then((p) => {
        if (!cancelled) setParts(p)
      })
      .catch(() => {
        // Catalogue indisponible : la boutique reste vide avec un message dédié
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [tick])

  const value = useMemo<PartsContextValue>(
    () => ({
      parts,
      loading,
      refresh,
      persistPart: async (part: Part) => {
        await savePart(part, Date.now())
        refresh()
      },
      removePart: async (id: string) => {
        await deletePart(id)
        refresh()
      },
    }),
    [parts, loading],
  )

  return <PartsContext.Provider value={value}>{children}</PartsContext.Provider>
}

export function useParts(): PartsContextValue {
  const ctx = useContext(PartsContext)
  if (!ctx) throw new Error('useParts doit être utilisé dans PartsProvider')
  return ctx
}
