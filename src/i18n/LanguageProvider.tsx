import { useEffect, useMemo, type ReactNode } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage.ts'
import { I18nContext } from './context.ts'
import { translations, type Lang } from './translations.ts'

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [stored, setLang] = useLocalStorage<Lang>('lang', 'cs')
  // guard against a nonsense value in localStorage
  const lang: Lang = stored in translations ? stored : 'cs'

  // <html lang="…"> for screen readers and search engines
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  // useMemo: a new object only when the language changes, so consumers don't re-render needlessly
  const value = useMemo(
    () => ({ lang, setLang, t: translations[lang] }),
    [lang, setLang],
  )

  return <I18nContext value={value}>{children}</I18nContext>
}
