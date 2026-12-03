/** Dnešní datum v lokálním čase jako ISO (YYYY-MM-DD). */
export function todayIso(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

// Formátování dnů a časů je podle jazyka v src/i18n/translations.ts.
