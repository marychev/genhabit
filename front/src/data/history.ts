// Модель истории по часам (чистый модуль, без React).
// Каждый час — «отмечен» (крестик-событие), «прошёл» (зелёный) или «впереди» (серый).
// «Крестики» накладываются из EventsRepository поверх пустого состояния.

import type { HabitEvent } from './events'
import { dateKey, pad2 } from './time'

export type HourState = 'marked' | 'past' | 'future'

export interface DayHistory {
  key: string // ISO-дата (yyyy-mm-dd) — стабильный ключ для React
  date: Date // начало суток — источник даты для заголовка/новых отметок
  label: string // dd.mm
  isToday: boolean
  hours: HourState[] // ровно 24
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

// Ключ «день#час» для быстрой проверки, был ли в этот час крестик.
function hourKey(d: Date): string {
  return `${dateKey(d)}#${d.getHours()}`
}

function buildDay(day: Date, now: Date, marked: Set<string>): DayHistory {
  const key = dateKey(day)
  const hours: HourState[] = []
  for (let h = 0; h < HOURS_PER_DAY; h++) {
    if (marked.has(`${key}#${h}`)) {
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
    isToday: sameDay(day, now),
    hours,
  }
}

// Разбор ключа "yyyy-mm-dd" в дату (начало суток). null — если ключ битый.
function parseDayKeyDate(key: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key)
  if (!m) return null
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  return Number.isNaN(d.getTime()) ? null : d
}

// Один день по ключу (yyyy-mm-dd) с наложенными крестиками — для детальной
// страницы дня (маршрут /history/:dayKey переживает перезагрузку).
export function buildDayByKey(
  key: string,
  events: HabitEvent[] = [],
  now: Date = new Date(),
): DayHistory | null {
  const day = parseDayKeyDate(key)
  if (!day) return null
  const marked = new Set(events.map((e) => hourKey(new Date(e.createdAt))))
  return buildDay(day, now, marked)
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
export function buildHistory(events: HabitEvent[] = [], now: Date = new Date()): HistoryWeek[] {
  const origin = startOfDay(firstEventDate(events) ?? now)
  const marked = new Set(events.map((e) => hourKey(new Date(e.createdAt))))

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
      days.push(buildDay(day, now, marked))
    }
    result.push({
      index: w + 1,
      rangeLabel: `${days[0].label} – ${days[days.length - 1].label}`,
      days,
    })
  }
  return result
}
