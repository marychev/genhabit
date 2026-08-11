import { describe, it, expect } from 'vitest'
import { canAdvance } from './progress'
import { LEVELS, LEVEL_COUNT } from './levels'
import type { HabitEvent } from './events'

const DAY = 24 * 60 * 60 * 1000
const L1 = LEVELS[1] // промежуток 2 часа

// n отметок с шагом stepMs, начиная с base.
function series(base: number, stepMs: number, n: number): HabitEvent[] {
  return Array.from({ length: n }, (_, i) => {
    const t = new Date(base + i * stepMs).toISOString()
    return { id: t, createdAt: t }
  })
}

const BASE = new Date(2026, 0, 1, 12, 0, 0).getTime()

describe('canAdvance — провизорное правило перехода', () => {
  it('меньше двух отметок — рано', () => {
    expect(canAdvance([], L1)).toBe(false)
    expect(canAdvance(series(BASE, DAY, 1), L1)).toBe(false)
  })

  it('активность не покрывает окно (7 дней) — рано', () => {
    // 3 отметки по одной в день = размах всего 2 дня.
    expect(canAdvance(series(BASE, DAY, 3), L1)).toBe(false)
  })

  it('есть промежуток короче требуемого — нельзя', () => {
    // Размах 8 дней, но две соседние отметки в 1 часе (< 2 ч промежутка уровня).
    const spread = series(BASE, DAY, 8)
    const violating: HabitEvent[] = [
      ...spread,
      { id: 'x', createdAt: new Date(BASE + 60 * 60 * 1000).toISOString() }, // +1 час к первой
    ]
    expect(canAdvance(violating, L1)).toBe(false)
  })

  it('промежуток выдержан и окно покрыто (≥7 дней) — можно', () => {
    // 8 ежедневных отметок: размах ровно 7 дней, шаг 24 ч ≥ 2 ч.
    expect(canAdvance(series(BASE, DAY, 8), L1)).toBe(true)
  })

  it('на последнем уровне переход закрыт', () => {
    expect(canAdvance(series(BASE, DAY, 8), LEVELS[LEVEL_COUNT - 1])).toBe(false)
  })
})
