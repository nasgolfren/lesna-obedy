import { useEffect, useState } from 'react'

/**
 * Aktuální čas, který se sám obnovuje (výchozí každou minutu).
 * Komponenta, která ho používá, se tak pravidelně překreslí – např. „před 12 min“.
 */
export function useNow(intervalMs = 60_000): Date {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(id) // úklid: zrušit interval při odpojení
  }, [intervalMs])

  return now
}
