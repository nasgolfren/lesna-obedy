import type { Lang } from '../i18n/translations.ts'
import { useI18n } from '../i18n/useI18n.ts'
import { Flag } from './Flag.tsx'
import { SegmentedControl } from './SegmentedControl.tsx'

const LANGS: { value: Lang; name: string }[] = [
  { value: 'cs', name: 'Čeština' },
  { value: 'en', name: 'English' },
]

export function LanguageToggle() {
  const { lang, setLang, t } = useI18n()

  return (
    <SegmentedControl
      label={t.langLabel}
      value={lang}
      onChange={setLang}
      options={LANGS.map((l) => ({
        value: l.value,
        // jen vlajka – název jazyka mají čtečky obrazovky a tooltip
        ariaLabel: l.name,
        label: <Flag lang={l.value} />,
      }))}
    />
  )
}
