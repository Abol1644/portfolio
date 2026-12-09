'use client'

import { labels as englishLabels } from '@/features/project-showcase/presentation'
import { interfaceFa } from './interface.fa'
import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'

export type Locale = 'en' | 'fa'
const LocaleContext = createContext<{
  locale: Locale
  setLocale: (locale: Locale) => void
}>({ locale: 'en', setLocale: () => {} })
export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, update] = useState<Locale>('en')
  const preferredLocale = useRef<Locale | null>(null)
  const pendingScroll = useRef<number | null>(null)
  useLayoutEffect(() => {
    if (preferredLocale.current === null) {
      let saved: Locale = 'en'
      try {
        if (localStorage.getItem('portfolio-locale') === 'fa') saved = 'fa'
      } catch {}
      preferredLocale.current = saved
    }
    const next = preferredLocale.current
    document.documentElement.lang = next
    document.documentElement.dir = next === 'fa' ? 'rtl' : 'ltr'
    if (next !== locale) {
      window.dispatchEvent(new Event('portfolio-locale-changing'))
      update(next)
    }
    if (pendingScroll.current !== null) {
      const top = pendingScroll.current
      pendingScroll.current = null
      if (Math.abs(window.scrollY - top) > 1)
        window.scrollTo({ top, behavior: 'instant' })
    }
  }, [locale])
  function setLocale(next: Locale) {
    if (next === locale) return
    pendingScroll.current = window.scrollY
    preferredLocale.current = next
    window.dispatchEvent(new Event('portfolio-locale-changing'))
    try {
      localStorage.setItem('portfolio-locale', next)
    } catch {}
    document.documentElement.lang = next
    document.documentElement.dir = next === 'fa' ? 'rtl' : 'ltr'
    update(next)
  }
  return (
    <LocaleContext.Provider value={{ locale, setLocale }}>
      {children}
    </LocaleContext.Provider>
  )
}
export function useLocale() {
  return useContext(LocaleContext)
}
export function LanguageSwitch() {
  const { locale, setLocale } = useLocale()
  return (
    <button
      type="button"
      className="language-switch"
      lang={locale === 'en' ? 'fa' : 'en'}
      aria-label={locale === 'en' ? 'Switch to Persian' : 'Switch to English'}
      onClick={() => setLocale(locale === 'en' ? 'fa' : 'en')}
    >
      {locale === 'en' ? 'فا' : 'EN'}
    </button>
  )
}

export function useWorkspaceLabels() {
  const { locale } = useLocale()
  if (locale === 'en') return englishLabels
  const f = interfaceFa.labels
  return {
    home: f['Back to Home'],
    workspace: f['Project workspace'],
    explorer: f['Project explorer'],
    projects: f.Projects,
    navigation: f['Project navigation'],
    previous: f['Previous project'],
    next: f['Next project'],
    index: f['Project index'],
    inspector: f['Visual inspector'],
    note: f['Live note'],
    inspect: (label: string) => f['Inspect '] + label,
    close: f['Close image viewer'],
    previousImage: f['Previous image'],
    nextImage: f['Next image'],
    toggle: f['Toggle project explorer'],
    closeExplorer: f['Close project explorer'],
  }
}
