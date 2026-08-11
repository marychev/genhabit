// Формат бэкапа для экспорта/импорта данных пользователя (история + уровень).
// Чистый модуль: сборка и разбор/валидация без файлового I/O и localStorage,
// чтобы формат было легко покрыть тестами. Версионируем на будущее (миграции).
import type { HabitEvent } from './events'

export const BACKUP_VERSION = 1

export interface Backup {
  app: 'genhabit'
  version: number
  exportedAt: string // ISO-время выгрузки
  level: number // индекс текущего уровня
  events: HabitEvent[]
}

export interface ParsedBackup {
  events: HabitEvent[]
  level: number | null // null — если в бэкапе уровня не было
}

// Собрать объект бэкапа (сериализацию/скачивание делает вызывающий код).
export function buildBackup(events: HabitEvent[], level: number, exportedAt: string): Backup {
  return { app: 'genhabit', version: BACKUP_VERSION, exportedAt, level, events }
}

// Разобрать и провалидировать текст бэкапа. Кидает Error с понятным сообщением;
// битые отметки молча пропускаются, но структура файла обязана быть корректной.
export function parseBackup(text: string): ParsedBackup {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('файл не является корректным JSON')
  }
  if (typeof data !== 'object' || data === null) throw new Error('неверный формат бэкапа')

  const obj = data as Record<string, unknown>
  if (obj.app !== 'genhabit') throw new Error('это не бэкап GenHabit')
  if (!Array.isArray(obj.events)) throw new Error('в бэкапе нет списка отметок')

  const events: HabitEvent[] = []
  for (const raw of obj.events) {
    if (typeof raw !== 'object' || raw === null) continue
    const e = raw as Record<string, unknown>
    if (typeof e.id !== 'string') continue
    if (typeof e.createdAt !== 'string' || Number.isNaN(Date.parse(e.createdAt))) continue
    const ev: HabitEvent = { id: e.id, createdAt: e.createdAt }
    if (typeof e.note === 'string') ev.note = e.note
    events.push(ev)
  }

  const level = typeof obj.level === 'number' && Number.isFinite(obj.level) ? obj.level : null
  return { events, level }
}
