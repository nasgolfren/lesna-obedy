import { useEffect, useState } from 'react'

type AvatarsModule = typeof import('../lib/avatars.ts')

// Sdílené mezi všemi komponentami: modul se stáhne jen jednou.
let loaded: AvatarsModule | undefined
let loading: Promise<AvatarsModule> | undefined

/**
 * Obrázek avataru, nebo null, dokud se kresby nenačtou (pak výchozí ikonka).
 *
 * Kresby jsou velké, takže se stahují až dodatečně přes dynamický `import()`
 * – stránka s menu se zobrazí hned a avatary se doplní o chvilku později.
 */
export function useAvatarUri(id: string | null | undefined): string | null {
  const [, rerender] = useState(0)

  useEffect(() => {
    if (!id || loaded) return
    let active = true
    loading ??= import('../lib/avatars.ts')
    loading.then(
      (module) => {
        loaded = module
        if (active) rerender((n) => n + 1)
      },
      (error: unknown) => {
        // např. výpadek sítě – zůstane výchozí ikonka, příště zkusit znovu
        console.error('Avatary se nepodařilo načíst:', error)
        loading = undefined
      },
    )
    return () => {
      active = false // komponenta mezitím zmizela – nepřekreslovat
    }
  }, [id])

  return id && loaded ? loaded.avatarUri(id) : null
}
