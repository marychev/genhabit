// Доменный слой «крестиков». UI работает только с интерфейсом EventsRepository,
// а не с конкретным хранилищем. Сейчас — localStorage; позже за тем же
// интерфейсом можно подключить IndexedDB, нативный SQLite (мобилка) или бэкенд.

export interface HabitEvent {
  id: string
  createdAt: string // ISO 8601 (UTC)
  note?: string // необязательный комментарий к отметке
}

// Поля события, которые можно менять (всё кроме id).
export type HabitEventPatch = Partial<Omit<HabitEvent, 'id'>>

// Интерфейс намеренно асинхронный: localStorage синхронный, но IndexedDB/
// SQLite/сеть — нет. Так замену движка не придётся переписывать в UI.
export interface EventsRepository {
  list(): Promise<HabitEvent[]>
  add(createdAt?: Date): Promise<HabitEvent>
  remove(id: string): Promise<void>
  update(id: string, patch: HabitEventPatch): Promise<void>
  clear(): Promise<void> // удалить все отметки (сброс прогресса)
  replaceAll(events: HabitEvent[]): Promise<void> // заменить всё (импорт бэкапа)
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

  async update(id: string, patch: HabitEventPatch): Promise<void> {
    writeAll(readAll().map((e) => (e.id === id ? { ...e, ...patch } : e)))
  }

  async clear(): Promise<void> {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // хранилище недоступно — переживём
    }
  }

  async replaceAll(events: HabitEvent[]): Promise<void> {
    writeAll(events)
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
