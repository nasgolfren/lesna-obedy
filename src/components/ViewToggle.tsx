import { useI18n } from '../i18n/useI18n.ts'
import { SegmentedControl } from './SegmentedControl.tsx'

export type View = 'today' | 'week'

interface Props {
  value: View
  onChange: (view: View) => void
}

export function ViewToggle({ value, onChange }: Props) {
  const { t } = useI18n()

  return (
    <SegmentedControl
      label={t.viewLabel}
      value={value}
      onChange={onChange}
      options={[
        { value: 'today', label: t.today },
        { value: 'week', label: t.week },
      ]}
    />
  )
}
