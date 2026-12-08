import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

import { LOCALE, type Locale } from './locales'

const SUPPORTED_LOCALES: Locale[] = ['en', 'zh', 'ms']
const STORAGE_KEY = 'brighten-lang'

export type Translate = (key: string, replacements?: Record<string, string | number>) => string

type I18nValue = {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: Translate
}

const I18nContext = createContext<I18nValue | null>(null)

function detectLocale(): Locale {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored && SUPPORTED_LOCALES.includes(stored as Locale)) return stored as Locale
  } catch {
    // Storage can be blocked (private mode); English is the default.
  }
  return 'en'
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(detectLocale)

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dataset.locale = locale
  }, [locale])

  const setLocale = useCallback((next: Locale) => {
    if (!SUPPORTED_LOCALES.includes(next)) return
    setLocaleState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Ignore: the page still switches for this visit.
    }
  }, [])

  const t = useCallback<Translate>(
    (key, replacements) => {
      const table = LOCALE[locale] as Record<string, string>
      const fallback = LOCALE.en as Record<string, string>
      let value = table[key] ?? fallback[key] ?? key
      if (replacements) {
        for (const [name, replacement] of Object.entries(replacements)) {
          value = value.replace(new RegExp(`\\{${name}\\}`, 'g'), String(replacement))
        }
      }
      return value
    },
    [locale],
  )

  const value = useMemo(() => ({ locale, setLocale, t }), [locale, setLocale, t])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const value = useContext(I18nContext)
  if (!value) throw new Error('useI18n must be used inside <I18nProvider>')
  return value
}

/** Keys pasted from the original pages still carry a little markup; React needs it as text. */
export function stripTags(text: string) {
  return text.replace(/<[^>]+>/g, '').replace(/&ensp;/g, '\u2002').replace(/&nbsp;/g, ' ')
}

export { SUPPORTED_LOCALES }
export type { Locale }
