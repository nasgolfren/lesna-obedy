import { useEffect, useMemo, type ReactNode } from 'react'
import { useLocalStorage } from '../hooks/useLocalStorage.ts'
import { I18nContext } from './context.ts'
import { translations, type Lang } from './translations.ts'

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [stored, setLang] = useLocalStorage<Lang>('lang', 'cs')
  // ochrana proti nesmyslné hodnotě v localStorage
  const lang: Lang = stored in translations ? stored : 'cs'

  // <html lang="…"> pro čtečky obrazovky a vyhledávače
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  // useMemo: nový objekt jen při změně jazyka, ať se zbytečně nepřekreslují všichni odběratelé
  const value = useMemo(
    () => ({ lang, setLang, t: translations[lang] }),
    [lang, setLang],
  )

  return <I18nContext value={value}>{children}</I18nContext>
}
