export type Lang = 'cs' | 'en'

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const noon = (iso: string) => new Date(`${iso}T12:00:00`)

const cs = {
  title: 'Lesná obědy',
  lunchMenu: 'Polední menu',
  updated: 'Aktualizováno',
  loading: 'Píšu křídou na tabuli…',
  loadError: 'Menu se nepodařilo načíst',
  devHint: 'Spustil jsi',
  viewLabel: 'Zobrazení',
  langLabel: 'Jazyk',
  today: 'Dnes',
  week: 'Celý týden',
  todayBadge: 'dnes',
  web: 'web',
  directionsTitle: 'Trasa pěšky z místa, kde právě jsi',
  restaurantError: 'Menu se nepodařilo načíst – mrkni přímo na web podniku.',
  noMenu: 'Dnes se nevaří menu.',
  // "Jdu sem" – who's going where for lunch
  goHere: 'Jdu sem',
  goersLabel: 'Kdo sem dnes jde',
  joinTitle: 'Jdu na oběd',
  yourName: 'Tvoje jméno',
  time: 'V kolik',
  confirm: 'Potvrdit',
  cancel: 'Zrušit',
  notGoing: 'Nakonec nejdu',
  saveError: 'Nepodařilo se uložit, zkus to prosím znovu.',
  moveNote: (from: string) => `Tvůj plán v podniku ${from} se přesune sem.`,
  save: 'Uložit',
  goingAs: 'Jdeš jako',
  profileTitle: 'Můj profil',
  profileSaved: 'Profil byl úspěšně uložen',
  chooseAvatar: 'Vyber si obrázek',
  avatarsMale: 'Pánské',
  avatarsFemale: 'Dámské',
  /** Section names from the data (data is in Czech, identity here). */
  sections: {} as Record<string, string>,
  /** Texts instead of a price ("v ceně"…). */
  priceTexts: {} as Record<string, string>,

  /** "2026-12-02" → "Středa 2. 12." */
  formatDay: (iso: string) => {
    const date = noon(iso)
    const weekday = date.toLocaleDateString('cs-CZ', { weekday: 'long' })
    return `${capitalize(weekday)} ${date.getDate()}. ${date.getMonth() + 1}.`
  },
  /** „2. 12. v 15:02“ */
  formatFetchedAt: (iso: string) => {
    const date = new Date(iso)
    const time = date.toLocaleTimeString('cs-CZ', {
      hour: '2-digit',
      minute: '2-digit',
    })
    return `${date.getDate()}. ${date.getMonth() + 1}. v ${time}`
  },
  /** "před chvílí", "před 12 min", "před 3 h", "včera", "před 2 dny" (relative time) */
  formatAgo: (minutes: number) => {
    if (minutes < 1) return 'před chvílí'
    if (minutes < 60) return `před ${minutes} min`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `před ${hours} h`
    const days = Math.floor(hours / 24)
    return days === 1 ? 'včera' : `před ${days} dny`
  },
}

export type Translations = typeof cs

/** The `Translations` type ensures English has all the keys Czech has. */
const en: Translations = {
  title: 'Lesná Lunches',
  lunchMenu: 'Lunch menu',
  updated: 'Updated',
  loading: 'Writing on the chalkboard…',
  loadError: 'Could not load the menus',
  devHint: 'Did you run',
  viewLabel: 'View',
  langLabel: 'Language',
  today: 'Today',
  week: 'Whole week',
  todayBadge: 'today',
  web: 'website',
  directionsTitle: 'Walking directions from where you are',
  restaurantError:
    'Could not load the menu – please check the restaurant’s website.',
  noMenu: 'No lunch menu today.',
  goHere: 'I’m going',
  goersLabel: 'Who is going here today',
  joinTitle: 'Lunch plan',
  yourName: 'Your name',
  time: 'Time',
  confirm: 'Confirm',
  cancel: 'Cancel',
  notGoing: 'Not going after all',
  saveError: 'Could not save, please try again.',
  moveNote: (from) => `Your plan at ${from} will move here.`,
  save: 'Save',
  goingAs: 'Going as',
  profileTitle: 'My profile',
  profileSaved: 'Profile saved successfully',
  chooseAvatar: 'Pick a picture',
  avatarsMale: 'Men',
  avatarsFemale: 'Women',
  sections: {
    Polévka: 'Soup',
    Předkrm: 'Starter',
    'Hlavní jídlo': 'Main course',
    Sladké: 'Dessert',
    'Stálá nabídka': 'Always available',
  },
  priceTexts: {
    'v ceně': 'included',
  },

  formatDay: (iso) =>
    noon(iso).toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
    }),
  formatFetchedAt: (iso) => {
    const date = new Date(iso)
    const day = date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
    })
    const time = date.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    })
    return `${day} at ${time}`
  },
  formatAgo: (minutes) => {
    if (minutes < 1) return 'just now'
    if (minutes < 60) return `${minutes} min ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours} h ago`
    const days = Math.floor(hours / 24)
    return days === 1 ? 'yesterday' : `${days} days ago`
  },
}

export const translations: Record<Lang, Translations> = { cs, en }

/** Minutes between two moments (for `formatAgo`). */
export const minutesSince = (iso: string, now: Date) =>
  Math.floor((now.getTime() - new Date(iso).getTime()) / 60_000)
