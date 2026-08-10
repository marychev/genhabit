import { useCallback, useEffect, useMemo, useState } from 'react'
import { eventsRepo, type HabitEvent, type HabitEventPatch } from '../data/events'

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

  // Изменить отметку: время (createdAt) и/или комментарий (note).
  const update = useCallback(async (id: string, patch: HabitEventPatch) => {
    await eventsRepo.update(id, patch)
    setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)))
  }, [])

  // Добавить отметку в конкретный час дня (на начало часа, HH:00). В одном часу
  // может быть несколько отметок — они не перезаписывают друг друга.
  const addHour = useCallback(
    async (date: Date, hour: number) => {
      const at = new Date(date)
      at.setHours(hour, 0, 0, 0)
      return add(at)
    },
    [add],
  )

  // Последняя отметка — самая поздняя по времени (не по порядку добавления:
  // отметки задним числом через редактор дописываются в конец массива).
  // createdAt — ISO 8601 в UTC, поэтому сравнение строк даёт верный порядок.
  const lastEvent = useMemo(
    () =>
      events.length
        ? events.reduce((latest, e) => (e.createdAt > latest.createdAt ? e : latest))
        : null,
    [events],
  )

  return { events, add, remove, update, addHour, lastEvent }
}
