// Модель истории по часам (чистый модуль, без React).
// Пустое состояние: каждый час — «прошёл» (зелёный) или «впереди» (серый).
// Позже сюда ляжет наложение реальных «крестиков» из EventsRepository.

import { pad2 } from './time'

export type HourState = 'past' | 'future'

export interface DayHistory {
  key: string // ISO-дата (yyyy-mm-dd) — стабильный ключ для React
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

function buildDay(day: Date, now: Date): DayHistory {
  const hours: HourState[] = []
  for (let h = 0; h < HOURS_PER_DAY; h++) {
    const hourEnd = new Date(day)
    hourEnd.setHours(h + 1, 0, 0, 0)
    // час «прошёл», когда он полностью закончился
    hours.push(hourEnd <= now ? 'past' : 'future')
  }
  return {
    key: `${day.getFullYear()}-${pad2(day.getMonth() + 1)}-${pad2(day.getDate())}`,
    label: `${pad2(day.getDate())}.${pad2(day.getMonth() + 1)}`,
    isToday: sameDay(day, now),
    hours,
  }
}

export interface HistoryWeek {
  index: number // 1-based номер недели
  rangeLabel: string // "07.08 – 13.08"
  days: DayHistory[]
}

// Несколько недель начиная с сегодняшнего дня (сегодня — первый день, дальше
// вперёд). Сгруппировано по 7 дней для разделения и скролла в UI.
export function buildWeeksFromToday(now: Date = new Date(), weeks = 4): HistoryWeek[] {
  const start = startOfDay(now)
  const result: HistoryWeek[] = []

  for (let w = 0; w < weeks; w++) {
    const days: DayHistory[] = []
    for (let d = 0; d < 7; d++) {
      const day = new Date(start)
      day.setDate(start.getDate() + w * 7 + d)
      days.push(buildDay(day, now))
    }
    result.push({
      index: w + 1,
      rangeLabel: `${days[0].label} – ${days[days.length - 1].label}`,
      days,
    })
  }
  return result
}
