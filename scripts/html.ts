import { decodeHTML } from 'entities'

/** Converts HTML to lines of plain text (no scripts, styles or empty lines). */
export function htmlToLines(html: string): string[] {
  const text = html
    .replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|tr|h\d|td|th|section|article)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')

  return decodeHTML(text)
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
}

const pad = (n: number) => String(n).padStart(2, '0')

/** "2. 12." → ISO date; the year is derived from `now` (handles the year boundary). */
export function toIsoDate(day: number, month: number, now: Date): string {
  let year = now.getFullYear()
  const diff = month - (now.getMonth() + 1)
  if (diff > 6) year -= 1
  if (diff < -6) year += 1
  return `${year}-${pad(month)}-${pad(day)}`
}

/** ISO date + n days. */
export function addDays(iso: string, days: number): string {
  const date = new Date(`${iso}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`
}
