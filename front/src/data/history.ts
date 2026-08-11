// Модель истории по часам (чистый модуль, без React).
// Каждый час — «отмечен» (крестик-событие), «прошёл» (зелёный) или «впереди» (серый).
// «Крестики» накладываются из EventsRepository поверх пустого состояния.

import type { HabitEvent } from './events'
import type { Level } from './levels'
import { violatedDays } from './progress'
import { dateKey, pad2 } from './time'

export type HourState = 'marked' | 'past' | 'future'

export interface DayHistory {
  key: string // ISO-дата (yyyy-mm-dd) — стабильный ключ для React
  date: Date // начало суток — источник даты для заголовка/новых отметок
  label: string // dd.mm
  isToday: boolean
  violated: boolean // день провален по правилу уровня (только завершённые дни)
  hours: HourState[] // ровно 24
  counts: number[] // ровно 24 — сколько отметок в каждом часу (0, если нет)
  eventsByHour: HabitEvent[][] // ровно 24 — отметки каждого часа, по времени
}

const HOURS_PER_DAY = 24

function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

// Начало дня (00:00) для date.
function startOfDay(date: Date): Date {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

// Ключ «день#час» для сопоставления событий с ячейкой истории.
function hourKey(d: Date): string {
  return `${dateKey(d)}#${d.getHours()}`
}

// События по «день#час», каждый бакет отсортирован по времени — один проход.
// Единственное место, где события раскладываются по часам: и счётчики, и списки
// отметок (редактор, тултипы) потом берутся из готовых бакетов.
function groupByHour(events: HabitEvent[]): Map<string, HabitEvent[]> {
  const groups = new Map<string, HabitEvent[]>()
  for (const e of events) {
    const k = hourKey(new Date(e.createdAt))
    const bucket = groups.get(k)
    if (bucket) bucket.push(e)
    else groups.set(k, [e])
  }
  for (const bucket of groups.values()) {
    bucket.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  }
  return groups
}

function buildDay(
  day: Date,
  now: Date,
  groups: Map<string, HabitEvent[]>,
  violated: Set<string>,
): DayHistory {
  const key = dateKey(day)
  const isToday = sameDay(day, now)
  const hours: HourState[] = []
  const counts: number[] = []
  const eventsByHour: HabitEvent[][] = []
  for (let h = 0; h < HOURS_PER_DAY; h++) {
    const bucket = groups.get(`${key}#${h}`) ?? []
    eventsByHour.push(bucket)
    counts.push(bucket.length)
    if (bucket.length > 0) {
      hours.push('marked') // был крестик — важнее прошёл/впереди
      continue
    }
    const hourEnd = new Date(day)
    hourEnd.setHours(h + 1, 0, 0, 0)
    // час «прошёл», когда он полностью закончился
    hours.push(hourEnd <= now ? 'past' : 'future')
  }
  return {
    key,
    date: new Date(day),
    label: `${pad2(day.getDate())}.${pad2(day.getMonth() + 1)}`,
    isToday,
    // Сегодня ещё не закрыт — красным помечаем только завершённые провальные дни.
    violated: !isToday && violated.has(key),
    hours,
    counts,
    eventsByHour,
  }
}

// Разбор ключа "yyyy-mm-dd" в дату (начало суток). null — если ключ битый или
// содержит несуществующую дату (проверяем round-trip: 2026-13-40 не «переползает»).
function parseDayKeyDate(key: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key)
  if (!m) return null
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  if (Number.isNaN(d.getTime())) return null
  return dateKey(d) === key ? d : null
}

// Один день по ключу (yyyy-mm-dd) с наложенными крестиками — для детальной
// страницы дня (маршрут /history/:dayKey переживает перезагрузку).
export function buildDayByKey(
  key: string,
  events: HabitEvent[] = [],
  now: Date = new Date(),
  level?: Level,
): DayHistory | null {
  const day = parseDayKeyDate(key)
  if (!day) return null
  const violated = level ? violatedDays(events, level) : new Set<string>()
  return buildDay(day, now, groupByHour(events), violated)
}

export interface HistoryWeek {
  index: number // 1-based номер недели
  rangeLabel: string // "07.08 – 13.08"
  days: DayHistory[]
}

const DAY_MS = 24 * 60 * 60 * 1000
const FORWARD_WEEKS = 4 // сколько недель показываем вперёд, начиная с текущей

// Дата самой ранней активности (или null, если событий ещё нет).
function firstEventDate(events: HabitEvent[]): Date | null {
  let min: Date | null = null
  for (const e of events) {
    const d = new Date(e.createdAt)
    if (!min || d < min) min = d
  }
  return min
}

// История прогресса: начало отсчёта — день ПЕРВОЙ активности (или сегодня, если
// активностей ещё нет), поэтому смена суток не «теряет» прошлые дни. Вперёд
// показываем FORWARD_WEEKS недель от текущей — пустой календарь-план.
export function buildHistory(
  events: HabitEvent[] = [],
  now: Date = new Date(),
  level?: Level,
): HistoryWeek[] {
  const origin = startOfDay(firstEventDate(events) ?? now)
  const groups = groupByHour(events)
  const violated = level ? violatedDays(events, level) : new Set<string>()

  // Прошедшие недели (от первой активности до текущей) + недели вперёд.
  const daysSpan = Math.floor((startOfDay(now).getTime() - origin.getTime()) / DAY_MS)
  const weeksBeforeNow = Math.floor(daysSpan / 7) // сколько недель раньше текущей
  const weeks = weeksBeforeNow + FORWARD_WEEKS
  const result: HistoryWeek[] = []

  for (let w = 0; w < weeks; w++) {
    const days: DayHistory[] = []
    for (let d = 0; d < 7; d++) {
      const day = new Date(origin)
      day.setDate(origin.getDate() + w * 7 + d)
      days.push(buildDay(day, now, groups, violated))
    }
    result.push({
      index: w + 1,
      rangeLabel: `${days[0].label} – ${days[days.length - 1].label}`,
      days,
    })
  }
  return result
}
