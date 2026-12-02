import { useCallback, useEffect, useState } from 'react'
import { api } from './client'

export function useApi<T>(path: string, refreshMs?: number) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchData = useCallback(() => {
    api<T>(path)
      .then((d) => {
        setData(d)
        setError(null)
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [path])

  const reload = useCallback(() => {
    setLoading(true)
    fetchData()
  }, [fetchData])

  useEffect(reload, [reload])

  // Refresco silencioso: no vuelve a mostrar "Cargando"
  useEffect(() => {
    if (!refreshMs) return
    const timer = setInterval(fetchData, refreshMs)
    return () => clearInterval(timer)
  }, [fetchData, refreshMs])

  return { data, error, loading, reload }
}
