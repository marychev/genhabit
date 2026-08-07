import { useEffect, useState } from 'react'
import { getHealth } from '../api/client'

export type ServerStatus = 'checking' | 'online' | 'offline'

// Следит за доступностью бэкенда: проверяет при монтировании и далее
// раз в intervalMs, чтобы статус восстанавливался, когда сервер вернётся.
export function useHealth(intervalMs = 20000): ServerStatus {
  const [status, setStatus] = useState<ServerStatus>('checking')

  useEffect(() => {
    let cancelled = false

    const check = () => {
      getHealth()
        .then(() => {
          if (!cancelled) setStatus('online')
        })
        .catch(() => {
          if (!cancelled) setStatus('offline')
        })
    }

    check()
    const id = setInterval(check, intervalMs)
    return () => {
      cancelled = true
      clearInterval(id)
    }
  }, [intervalMs])

  return status
}
