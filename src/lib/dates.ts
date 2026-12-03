/** Dnešní datum v lokálním čase jako ISO (YYYY-MM-DD). */
export function todayIso(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/** „2026-12-02“ → „Středa 2. 12.“ */
export function formatDay(iso: string): string {
  const date = new Date(`${iso}T12:00:00`)
  const weekday = date.toLocaleDateString('cs-CZ', { weekday: 'long' })
  const capitalized = weekday.charAt(0).toUpperCase() + weekday.slice(1)
  return `${capitalized} ${date.getDate()}. ${date.getMonth() + 1}.`
}

/** Čas poslední aktualizace, např. „2. 12. v 15:02“. */
export function formatFetchedAt(iso: string): string {
  const date = new Date(iso)
  const time = date.toLocaleTimeString('cs-CZ', {
    hour: '2-digit',
    minute: '2-digit',
  })
  return `${date.getDate()}. ${date.getMonth() + 1}. v ${time}`
}

/** Kolik je to od daného okamžiku: „před chvílí“, „před 12 min“, „před 3 h“, „před 2 dny“. */
export function formatAgo(iso: string, now = new Date()): string {
  const minutes = Math.floor((now.getTime() - new Date(iso).getTime()) / 60_000)
  if (minutes < 1) return 'před chvílí'
  if (minutes < 60) return `před ${minutes} min`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `před ${hours} h`
  const days = Math.floor(hours / 24)
  return days === 1 ? 'včera' : `před ${days} dny`
}
