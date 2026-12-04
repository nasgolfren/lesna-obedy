export interface Candidate {
  name: string
  address?: string
  website?: string
  /** Where the candidate comes from (can be several sources). */
  sources: ('lepsimenu' | 'osm')[]
  /** Link to the record in the source (lepsimenu.cz detail or OSM). */
  links: string[]
  lepsimenuSlug?: string
}

export interface MenuFinding {
  /** The page that looks most like a lunch menu. */
  url: string
  found: boolean
  /**
   * "jisté" (certain) = the page has a readable menu (days/prices) or a menu widget;
   * "ověř ručně" (check manually) = the page mentions a lunch menu, but dishes can't be read
   * (image, JavaScript).
   */
  confidence?: 'jisté' | 'ověř ručně'
  /** "HTML text", "PDF", "widget (restomat)", "jen Facebook", … */
  format: string
  /** Short reasoning: how many weekdays, prices etc. */
  evidence: string
}

export type FetchText = (url: string) => Promise<string>
