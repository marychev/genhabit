import { useCallback, useEffect, useState } from 'react'
import { eventsRepo, eventsInHour, type HabitEvent } from '../data/events'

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

  const add = useCallback(async (createdAt?: Date) => {
    const event = await eventsRepo.add(createdAt)
    setEvents((prev) => [...prev, event])
    return event
  }, [])

  const remove = useCallback(async (id: string) => {
    await eventsRepo.remove(id)
    setEvents((prev) => prev.filter((e) => e.id !== id))
  }, [])

  // Переключить отметку часа: если события в этом часу есть — снять все,
  // иначе поставить одну на начало часа (HH:00). Политика «что значит отметить
  // час» живёт здесь, в доменном слое, а не в UI.
  const toggleHour = useCallback(
    async (date: Date, hour: number) => {
      const ids = eventsInHour(events, date, hour).map((e) => e.id)
      if (ids.length) {
        await Promise.all(ids.map(remove))
      } else {
        const at = new Date(date)
        at.setHours(hour, 0, 0, 0)
        await add(at)
      }
    },
    [events, add, remove],
  )

  // Последняя отметка — считаем в одном месте (нужна и для истории, и для трекера).
  const lastEvent = events.length ? events[events.length - 1] : null

  return { events, add, remove, toggleHour, lastEvent }
}
