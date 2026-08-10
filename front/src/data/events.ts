// Доменный слой «крестиков». UI работает только с интерфейсом EventsRepository,
// а не с конкретным хранилищем. Сейчас — localStorage; позже за тем же
// интерфейсом можно подключить IndexedDB, нативный SQLite (мобилка) или бэкенд.

import { dateKey } from './time'

export interface HabitEvent {
  id: string
  createdAt: string // ISO 8601 (UTC)
}

// События, попавшие в конкретный час указанного дня.
export function eventsInHour(events: HabitEvent[], date: Date, hour: number): HabitEvent[] {
  return events.filter((e) => {
    const d = new Date(e.createdAt)
    return dateKey(d) === dateKey(date) && d.getHours() === hour
  })
}

// Интерфейс намеренно асинхронный: localStorage синхронный, но IndexedDB/
// SQLite/сеть — нет. Так замену движка не придётся переписывать в UI.
export interface EventsRepository {
  list(): Promise<HabitEvent[]>
  add(createdAt?: Date): Promise<HabitEvent>
  remove(id: string): Promise<void>
}

const STORAGE_KEY = 'genhabit.events'

export class LocalEventsRepository implements EventsRepository {
  async list(): Promise<HabitEvent[]> {
    return readAll()
  }

  async add(createdAt: Date = new Date()): Promise<HabitEvent> {
    const events = readAll()
    const event: HabitEvent = {
      id: crypto.randomUUID(),
      createdAt: createdAt.toISOString(),
    }
    events.push(event)
    writeAll(events)
    return event
  }

  async remove(id: string): Promise<void> {
    writeAll(readAll().filter((e) => e.id !== id))
  }
}

function readAll(): HabitEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as HabitEvent[]) : []
  } catch {
    // повреждённые данные не должны ронять приложение
    return []
  }
}

function writeAll(events: HabitEvent[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events))
}

// Единый экземпляр репозитория для приложения.
export const eventsRepo: EventsRepository = new LocalEventsRepository()
