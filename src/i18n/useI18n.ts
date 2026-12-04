import { useContext } from 'react'
import { I18nContext, type I18n } from './context.ts'

/** Current language, switching it, and texts: `const { t } = useI18n()`. */
export function useI18n(): I18n {
  const i18n = useContext(I18nContext)
  if (!i18n) throw new Error('useI18n() musí být uvnitř <LanguageProvider>')
  return i18n
}
