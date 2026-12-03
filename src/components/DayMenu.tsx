import type { MenuDay } from '../data/types.ts'
import { useI18n } from '../i18n/useI18n.ts'

interface Props {
  day: MenuDay | undefined
}

/** Jídla jednoho dne: sekce (Polévka, Hlavní jídlo…) a řádky s cenou. */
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
              <li
                key={j}
                className="group/item hover:bg-chalk/[0.07] flex items-baseline gap-2 rounded-md px-2 py-0.5 transition-colors duration-200"
              >
                {lang === 'en' && item.nameEn ? (
                  // anglicky, původní český název jako tooltip
                  <span title={item.name}>{item.nameEn}</span>
                ) : (
                  <span>{item.name}</span>
                )}
                {/* tečkovaná „vodicí“ čára jako na jídelním lístku */}
                <span
                  aria-hidden
                  className="border-chalk/25 group-hover/item:border-brass/60 min-w-6 flex-1 translate-y-[-0.25em] border-b-2 border-dotted transition-colors duration-200"
                />
                <span className="text-chalk group-hover/item:text-brass font-semibold whitespace-nowrap transition-colors duration-200">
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
