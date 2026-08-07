import { useCallback, useEffect, useState } from 'react'
import { eventsRepo, type HabitEvent } from '../data/events'

// Доступ к «крестикам» из React: загружает список и умеет добавлять новый.
export function useEvents() {
  const [events, setEvents] = useState<HabitEvent[]>([])

  useEffect(() => {
    let cancelled = false
    eventsRepo.list().then((list) => {
      if (!cancelled) setEvents(list)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const add = useCallback(async () => {
    const event = await eventsRepo.add()
    setEvents((prev) => [...prev, event])
    return event
  }, [])

  return { events, add }
}
