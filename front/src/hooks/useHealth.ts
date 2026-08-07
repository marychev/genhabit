import { useEffect, useState } from 'react'
import { getHealth } from '../api/client'

export type ServerStatus = 'checking' | 'online' | 'offline'

// Проверяет доступность бэкенда при монтировании.
export function useHealth(): ServerStatus {
  const [status, setStatus] = useState<ServerStatus>('checking')

  useEffect(() => {
    let cancelled = false
    getHealth()
      .then(() => {
        if (!cancelled) setStatus('online')
      })
      .catch(() => {
        if (!cancelled) setStatus('offline')
      })
    return () => {
      cancelled = true
    }
  }, [])

  return status
}
