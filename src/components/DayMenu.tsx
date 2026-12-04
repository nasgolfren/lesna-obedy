import type { MenuDay } from '../data/types.ts'
import { useI18n } from '../i18n/useI18n.ts'

interface Props {
  day: MenuDay | undefined
}

/** Dishes of one day: sections (Polévka, Hlavní jídlo…) and rows with prices. */
export function DayMenu({ day }: Props) {
  const { lang, t } = useI18n()

  if (!day || day.sections.length === 0) {
    return <p className="font-chalk text-chalk-dim text-2xl">{t.noMenu}</p>
  }

  return (
    <div className="space-y-3">
      {day.sections.map((section, i) => (
        <section key={i}>
          {section.title && (
            <h5 className="text-chalk-dim mb-1 font-sans text-[0.7rem] font-semibold tracking-[0.25em] uppercase">
              {t.sections[section.title] ?? section.title}
            </h5>
          )}
          <ul className="-mx-2 space-y-0.5">
            {section.items.map((item, j) => (
              <li key={j} className="flex items-baseline gap-2 px-2 py-0.5">
                {lang === 'en' && item.nameEn ? (
                  // in English, the original Czech name as a tooltip
                  <span title={item.name}>{item.nameEn}</span>
                ) : (
                  <span>{item.name}</span>
                )}
                {/* dotted leader line like on a printed menu */}
                <span
                  aria-hidden
                  className="border-chalk/25 min-w-6 flex-1 translate-y-[-0.25em] border-b-2 border-dotted"
                />
                <span className="text-chalk font-semibold whitespace-nowrap">
                  {item.price === null
                    ? (t.priceTexts[item.priceText] ?? item.priceText)
                    : `${item.price} Kč`}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
