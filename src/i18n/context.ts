import { createContext } from 'react'
import type { Lang, Translations } from './translations.ts'

export interface I18n {
  lang: Lang
  setLang: (lang: Lang) => void
  /** Texty v aktuálním jazyce, např. `t.today`. */
  t: Translations
}

/**
 * Context = „globální“ hodnota pro celý strom komponent bez předávání přes props.
 * Hodnotu dodává <LanguageProvider>, čte se hookem useI18n().
 */
export const I18nContext = createContext<I18n | null>(null)
