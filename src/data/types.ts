/**
 * Odkud a jak stahujeme menu. Nový typ webu = nová varianta tady
 * + parser ve scripts/sources/ + řádek v mapě ve scripts/fetch-menus.ts.
 */
export type MenuSource =
  | { type: 'lepsimenu'; slug: string }
  | { type: 'vyhlidka'; url: string }
  /** Restaurace Globus – stránka „nabídka“ dané pobočky na globus.cz */
  | { type: 'globus'; url: string }

/** Statická konfigurace podniku (src/data/restaurants.ts). */
export interface Restaurant {
  id: string
  name: string
  address: string
  /** Web podniku. */
  web: string
  /** Kde podnik zveřejňuje polední menu. */
  menuUrl: string
  source: MenuSource
}

export interface MenuItem {
  name: string
  /** Anglický překlad názvu (DeepL); chybí, když překlad není k dispozici. */
  nameEn?: string
  /** Cena v Kč; null když je jídlo „v ceně“ nebo bez ceny. */
  price: number | null
  /** Cena tak, jak je uvedená na webu („169 Kč“, „v ceně“, „—“). */
  priceText: string
}

export interface MenuSection {
  /** „Polévka“, „Hlavní jídlo“, … (prázdné, když web sekce nemá). */
  title: string
  items: MenuItem[]
}

export interface MenuDay {
  /** ISO datum, např. 2026-12-02. */
  date: string
  sections: MenuSection[]
}

export interface RestaurantMenu {
  id: string
  days: MenuDay[]
  /** Vyplněno, když se menu nepodařilo stáhnout. */
  error?: string
}

/** Obsah public/menus.json, který generuje `npm run menus`. */
export interface MenusFile {
  fetchedAt: string
  restaurants: RestaurantMenu[]
}
