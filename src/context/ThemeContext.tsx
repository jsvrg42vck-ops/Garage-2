import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { DEFAULT_THEME, fetchTheme, saveTheme, type ThemeSettings } from '../lib/api'

type ThemeContextValue = {
  theme: ThemeSettings
  setTheme: (t: ThemeSettings) => void
  persist: (t: ThemeSettings) => void
  reload: () => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

function applyCss(theme: ThemeSettings) {
  const root = document.documentElement
  root.style.setProperty('--racing', theme.buttonColor)
  root.style.setProperty('--bar-color', theme.barColor)
  root.style.setProperty('--hero-image', `url(${theme.heroImage})`)
  document.body.dataset.background = theme.background
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeSettings>(DEFAULT_THEME)

  const reload = () => {
    fetchTheme()
      .then((t) => {
        setThemeState(t)
        applyCss(t)
      })
      .catch(() => {
        // Thème par défaut si la base est injoignable
      })
  }

  useEffect(reload, [])

  const setTheme = (t: ThemeSettings) => {
    setThemeState(t)
    applyCss(t)
  }

  const persist = (t: ThemeSettings) => {
    setTheme(t)
    saveTheme(t).catch(() => {
      // Le thème reste appliqué même si la sauvegarde échoue
    })
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme, persist, reload }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme doit être utilisé dans ThemeProvider')
  return ctx
}

export function useThemeSaver(): (t: ThemeSettings) => void {
  const { setTheme } = useTheme()
  return (t: ThemeSettings) => {
    setTheme(t)
    saveTheme(t).catch(() => {
      // silencieux : le thème reste actif à l'écran
    })
  }
}
