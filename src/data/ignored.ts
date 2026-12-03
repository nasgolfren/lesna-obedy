/**
 * Podniky v Lesné, které vědomě nesledujeme. `npm run discover` je nehlásí jako nové.
 * Nový nezajímavý podnik z reportu = nový řádek tady (s důvodem).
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
