import type { Restaurant } from './types.ts'

/**
 * Sledované podniky v Brně-Lesné.
 * Nový podnik = nový řádek tady; `npm run menus` pak stáhne i jeho menu.
 */
export const restaurants: Restaurant[] = [
  {
    id: 'hasicarna-638',
    name: 'Hasičárna 638',
    address: 'Jurkovičova 244/1',
    web: 'https://hasicarnabrno.pubmenu.cz/',
    menuUrl: 'https://hasicarnabrno.pubmenu.cz/poledni-menu',
    source: { type: 'lepsimenu', slug: 'hasicarna-638' },
  },
  {
    id: 'charlies-4est',
    name: "Charlie's 4est",
    address: 'Fillova 260/1',
    web: 'https://www.charlies4est.cz/',
    menuUrl: 'https://www.charlies4est.cz/menu/',
    source: { type: 'lepsimenu', slug: 'charlies-4est' },
  },
  {
    id: 'jidelna-lesna',
    name: 'Jídelna Lesná',
    address: 'Slavíčkova 827/1a',
    web: 'https://jidelnalesna.eatbu.com/?lang=cs',
    menuUrl: 'https://jidelnalesna.eatbu.com/?lang=cs',
    source: { type: 'lepsimenu', slug: 'jidelna-lesna' },
  },
  {
    id: 'pizzeria-la-gamba',
    name: 'Pizzeria La Gamba',
    address: 'Okružní 884/9b',
    web: 'https://www.pizzeria-lagamba.com/',
    menuUrl: 'https://www.pizzeria-lagamba.com/denni-menu/',
    source: { type: 'lepsimenu', slug: 'pizzeria-la-gamba' },
  },
  {
    id: 'pool-grill',
    name: 'Pool Grill',
    address: 'Halasovo nám. 7',
    web: 'https://www.poolgrill.cz/',
    menuUrl: 'https://www.poolgrill.cz/pooledni-menu/',
    source: { type: 'lepsimenu', slug: 'pool-grill' },
  },
  {
    id: 'dukat',
    name: 'Restaurace Dukát',
    address: 'Loosova 1',
    web: 'https://www.restauracedukat.cz/',
    menuUrl: 'https://www.restauracedukat.cz/menu/tydenni-menu/',
    source: { type: 'lepsimenu', slug: 'dukat' },
  },
  {
    id: 'na-vyhlidce',
    name: 'Restaurace na Vyhlídce',
    address: 'Soběšická 508/154',
    web: 'https://www.restaurace-brno.cz/',
    menuUrl: 'https://www.restaurace-brno.cz/poledni-menu',
    source: {
      type: 'vyhlidka',
      url: 'https://www.restaurace-brno.cz/poledni-menu',
    },
  },
  {
    // není přímo v Lesné (Ivanovice), ale kolegové tam chodí
    id: 'globus',
    name: 'Restaurace Globus',
    address: 'Hradecká 40',
    web: 'https://www.globus.cz/brno/sluzby/restaurace',
    menuUrl: 'https://www.globus.cz/brno/sluzby/restaurace/nabidka',
    source: {
      type: 'globus',
      url: 'https://www.globus.cz/brno/sluzby/restaurace/nabidka',
    },
  },
]
