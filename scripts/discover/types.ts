export interface Candidate {
  name: string
  address?: string
  website?: string
  /** Odkud kandidát pochází (může jich být víc). */
  sources: ('lepsimenu' | 'osm')[]
  /** Odkaz na záznam ve zdroji (detail na lepsimenu.cz nebo OSM). */
  links: string[]
  lepsimenuSlug?: string
}

export interface MenuFinding {
  /** Stránka, která nejvíc vypadá jako polední menu. */
  url: string
  found: boolean
  /**
   * „jisté“ = na stránce je čitelné menu (dny/ceny) nebo menu widget;
   * „ověř ručně“ = stránka mluví o poledním menu, ale jídla nejdou přečíst
   * (obrázek, JavaScript).
   */
  confidence?: 'jisté' | 'ověř ručně'
  /** „HTML text“, „PDF“, „widget (restomat)“, „jen Facebook“, … */
  format: string
  /** Krátké zdůvodnění: kolik dní v týdnu, cen apod. */
  evidence: string
}

export type FetchText = (url: string) => Promise<string>
