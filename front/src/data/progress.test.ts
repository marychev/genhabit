import { describe, it, expect } from 'vitest'
import { evaluateLevel, violatedDays } from './progress'
import { LEVELS, LEVEL_COUNT } from './levels'
import type { HabitEvent } from './events'

const START = LEVELS[0] // лимит 20
const LVL = LEVELS[6] // держать 7 дней, не более 3 в день
const L8 = LEVELS[8] // держать 3 дня, не более 3 в день
const FINAL = LEVELS[LEVEL_COUNT - 1] // «Свобода»: лимит 0

const ev = (d: Date): HabitEvent => ({ id: d.toISOString(), createdAt: d.toISOString() })

// Одна отметка в полдень каждого из n дней, начиная с (y, m, d) — чистые дни.
function dailyNoon(y: number, m: number, d: number, n: number): HabitEvent[] {
  return Array.from({ length: n }, (_, i) => ev(new Date(y, m, d + i, 12, 0, 0)))
}

// count отметок в один день (12:00, 12:01, …) — чтобы устроить перебор за сутки.
function manyOn(y: number, m: number, d: number, count: number): HabitEvent[] {
  return Array.from({ length: count }, (_, i) => ev(new Date(y, m, d, 12, i, 0)))
}

describe('violatedDays — провал только по дневному лимиту', () => {
  it('чистые ежедневные отметки — ни одного провала', () => {
    expect(violatedDays(dailyNoon(2026, 0, 1, 5), START).size).toBe(0)
  })

  it('перебор за сутки (> maxPerDay) — день провален', () => {
    const overflow = manyOn(2026, 0, 1, 21) // 21 > лимит 20
    const bad = violatedDays(overflow, START)
    expect(bad.has('2026-01-01')).toBe(true)
    expect(bad.size).toBe(1)
  })

  it('короткий зазор НЕ проваливает день (пауза на прохождение не влияет)', () => {
    // Две отметки в 20 минутах друг от друга — в пределах лимита (2 ≤ 3 у LVL).
    const events = [ev(new Date(2026, 0, 1, 12, 0)), ev(new Date(2026, 0, 1, 12, 20))]
    expect(violatedDays(events, LVL).size).toBe(0)
  })

  it('финал «Свобода» (лимит 0): любая отметка — провал дня', () => {
    const bad = violatedDays([ev(new Date(2026, 0, 1, 12, 0))], FINAL)
    expect(bad.has('2026-01-01')).toBe(true)
  })
})

describe('evaluateLevel — прохождение уровня (holdDays дней подряд, один шанс)', () => {
  const from = new Date(2026, 0, 1).getTime()

  it('7 чистых завершённых дней подряд — можно перейти', () => {
    const now = new Date(2026, 0, 8, 12, 0).getTime() // вчера = 7 янв
    const st = evaluateLevel(dailyNoon(2026, 0, 1, 7), LVL, from, now)
    expect(st.passed).toBe(true)
    expect(st.cleanStreak).toBe(7)
  })

  it('6 чистых дней — ещё рано', () => {
    const now = new Date(2026, 0, 7, 12, 0).getTime() // вчера = 6 янв
    const st = evaluateLevel(dailyNoon(2026, 0, 1, 6), LVL, from, now)
    expect(st.passed).toBe(false)
    expect(st.cleanStreak).toBe(6)
  })

  it('один сорванный день (перебор) среди семи — шанс потрачен, но 7 не набрано', () => {
    const events = [...dailyNoon(2026, 0, 1, 7), ...manyOn(2026, 0, 4, 4)] // 4 янв: перебор
    const now = new Date(2026, 0, 8, 12, 0).getTime()
    const st = evaluateLevel(events, LVL, from, now)
    expect(st.passed).toBe(false)
    expect(st.chanceSpent).toBe(true)
    expect(st.cleanStreak).toBe(6) // 3 до срыва + 3 после
  })

  it('восьмой чистый день перекрывает единственный срыв — переход открыт', () => {
    const events = [...dailyNoon(2026, 0, 1, 8), ...manyOn(2026, 0, 4, 4)]
    const now = new Date(2026, 0, 9, 12, 0).getTime() // вчера = 8 янв
    const st = evaluateLevel(events, LVL, from, now)
    expect(st.passed).toBe(true)
    expect(st.chanceSpent).toBe(true)
  })

  it('второй срыв обнуляет серию и возвращает шанс', () => {
    const events = [
      ...dailyNoon(2026, 0, 1, 8),
      ...manyOn(2026, 0, 3, 4), // срыв 3 янв (тратит шанс)
      ...manyOn(2026, 0, 6, 4), // срыв 6 янв (сброс серии)
    ]
    const now = new Date(2026, 0, 9, 12, 0).getTime()
    const st = evaluateLevel(events, LVL, from, now)
    expect(st.passed).toBe(false)
    expect(st.chanceSpent).toBe(false)
    expect(st.cleanStreak).toBe(2) // только 7–8 янв
  })

  it('сегодняшний день не оценивается', () => {
    const events = [...dailyNoon(2026, 0, 1, 7), ...manyOn(2026, 0, 8, 4)] // перебор сегодня
    const now = new Date(2026, 0, 8, 13, 0).getTime() // сегодня = 8 янв
    const st = evaluateLevel(events, LVL, from, now)
    expect(st.passed).toBe(true) // сегодняшний перебор игнорируется
  })

  it('короткий зазор внутри дня не мешает пройти уровень', () => {
    const events = [...dailyNoon(2026, 0, 1, 7), ev(new Date(2026, 0, 4, 12, 10))] // 4 янв: 2 ≤ 3
    const now = new Date(2026, 0, 8, 12, 0).getTime()
    expect(evaluateLevel(events, LVL, from, now).passed).toBe(true)
  })

  it('уровень с holdDays=3 проходится за 3 чистых дня', () => {
    expect(L8.holdDays).toBe(3)
    const now = new Date(2026, 0, 4, 12, 0).getTime() // вчера = 3 янв
    const st = evaluateLevel(dailyNoon(2026, 0, 1, 3), L8, from, now)
    expect(st.passed).toBe(true)
    expect(st.cleanStreak).toBe(3)
  })

  it('на финальном уровне переход закрыт', () => {
    const now = new Date(2026, 0, 12, 12, 0).getTime()
    const st = evaluateLevel(dailyNoon(2026, 0, 1, 10), FINAL, from, now)
    expect(st.passed).toBe(false)
    expect(st.isLast).toBe(true)
  })
})
