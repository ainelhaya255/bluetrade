import { useCallback, useEffect, useState } from 'react'
import { loadCatalog } from './catalog'
import type { Catalog } from './types'

let cache: Promise<Catalog> | null = null

export function useCatalog() {
  const [catalog, setCatalog] = useState<Catalog | null>(null)
  const [error, setError] = useState(false)

  const load = useCallback(() => {
    setError(false)
    if (!cache) {
      cache = loadCatalog().catch((err) => {
        cache = null
        throw err
      })
    }
    cache.then(setCatalog).catch(() => setError(true))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return { catalog, error, retry: load }
}
