import { describe, it, expect } from 'vitest'
import { buildDayByKey, buildHistory } from './history'
import type { HabitEvent } from './events'

// Отметка в конкретный локальный момент (id не важен для истории).
const ev = (d: Date): HabitEvent => ({ id: d.toISOString(), createdAt: d.toISOString() })

const NOON = new Date(2026, 7, 11, 12, 0, 0) // 11 авг 2026, полдень (локально)

describe('buildDayByKey', () => {
  it('битый ключ → null', () => {
    expect(buildDayByKey('не-дата', [], NOON)).toBeNull()
    expect(buildDayByKey('2026-13-40', [], NOON)).toBeNull()
  })

  it('вчерашний день без отметок: все 24 часа «прошли», счётчики нули', () => {
    const day = buildDayByKey('2026-08-10', [], NOON)!
    expect(day.hours).toHaveLength(24)
    expect(day.hours.every((h) => h === 'past')).toBe(true)
    expect(day.counts.every((c) => c === 0)).toBe(true)
    expect(day.isToday).toBe(false)
  })

  it('час с отметкой становится marked и считается', () => {
    const day = buildDayByKey('2026-08-10', [ev(new Date(2026, 7, 10, 9, 30))], NOON)!
    expect(day.hours[9]).toBe('marked')
    expect(day.counts[9]).toBe(1)
    expect(day.eventsByHour[9]).toHaveLength(1)
  })

  it('сегодня: прошедшие часы «past», будущие — «future» относительно now', () => {
    const day = buildDayByKey('2026-08-11', [], NOON)!
    expect(day.isToday).toBe(true)
    expect(day.hours[9]).toBe('past') // 10:00 <= 12:00
    expect(day.hours[11]).toBe('past') // 12:00 <= 12:00 — час закончился
    expect(day.hours[12]).toBe('future') // 13:00 > 12:00
    expect(day.hours[13]).toBe('future')
  })
})

describe('buildHistory', () => {
  it('без событий: отсчёт от сегодня, только недели вперёд', () => {
    const weeks = buildHistory([], NOON)
    expect(weeks).toHaveLength(4) // FORWARD_WEEKS
    expect(weeks[0].days[0].key).toBe('2026-08-11')
  })

  it('есть прошлая активность: origin — день первой отметки, добавляются прошлые недели', () => {
    const first = new Date(2026, 7, 1, 9, 0) // 10 дней назад
    const weeks = buildHistory([ev(first)], NOON)
    // 10 дней ≈ 1 прошлая неделя + 4 вперёд
    expect(weeks).toHaveLength(5)
    expect(weeks[0].days[0].key).toBe('2026-08-01')
    expect(weeks[0].days[0].counts[9]).toBe(1)
  })
})
