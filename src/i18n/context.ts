import { createContext } from 'react'
import type { Lang, Translations } from './translations.ts'

export interface I18n {
  lang: Lang
  setLang: (lang: Lang) => void
  /** Texts in the current language, e.g. `t.today`. */
  t: Translations
}

/**
 * Context = a "global" value for the whole component tree without passing props.
 * The value is provided by <LanguageProvider> and read with the useI18n() hook.
 */
export const I18nContext = createContext<I18n | null>(null)
