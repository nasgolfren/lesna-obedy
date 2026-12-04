/**
 * Restaurants in Lesná we deliberately don't track. `npm run discover` doesn't report them as new.
 * A new uninteresting restaurant from the report = a new line here (with a reason).
 */
export interface IgnoredPlace {
  name: string
  address?: string
  reason: string
}

export const ignoredPlaces: IgnoredPlace[] = [
  {
    name: 'Restaurace U Antoníčka',
    address: 'Trtílkova 912/24',
    reason: 'zavřeno',
  },
  { name: 'LOCAL Cafe & Restaurant', reason: 'zavřeno' },
  {
    name: 'Amici Pizza & Burgers',
    address: 'Okružní 732/5',
    reason: 'nemá polední menu',
  },
  { name: 'Bogota', reason: 'menu jen jako screenshoty na Facebooku' },
  {
    name: 'Restaurace & Pub Les',
    address: 'Jurkovičova 244/1',
    reason: 'dnes Hasičárna 638',
  },
  {
    name: 'Bistro TEĎ&TADY',
    address: 'Jurkovičova 244/1',
    reason: 'zrušeno',
  },
]
