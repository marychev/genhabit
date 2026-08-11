import { describe, it, expect } from 'vitest'
import { LEVELS, LEVEL_COUNT } from './levels'

const HOUR = 60 * 60 * 1000

describe('LEVELS — прогрессия промежутка и паузы', () => {
  it('ровно LEVEL_COUNT уровней (16 обычных + финал)', () => {
    expect(LEVELS).toHaveLength(LEVEL_COUNT)
    expect(LEVEL_COUNT).toBe(17)
  })

  it('Старт (0): промежуток 1 час, минимальная пауза 30 мин', () => {
    const start = LEVELS[0]
    expect(start.title).toBe('Старт')
    expect(start.intervalMs).toBe(1 * HOUR)
    expect(start.cooldownMs).toBe(HOUR / 2)
  })

  it('обычные уровни (0..15): +1 час к промежутку, пауза = промежуток/2', () => {
    for (let i = 0; i < LEVEL_COUNT - 1; i++) {
      expect(LEVELS[i].intervalMs).toBe((i + 1) * HOUR)
      expect(LEVELS[i].cooldownMs).toBe(Math.floor(LEVELS[i].intervalMs / 2))
    }
    expect(LEVELS[1].title).toBe('Уровень 1')
    expect(LEVELS[1].intervalMs).toBe(2 * HOUR)
    expect(LEVELS[15].intervalMs).toBe(16 * HOUR) // последний обычный — 16 ч
  })

  it('дневной лимит — заданная вручную таблица (не более N в день)', () => {
    expect(LEVELS.map((l) => l.maxPerDay)).toEqual([
      20, 12, 9, 7, 5, 4, 3, 3, 3, 2, 2, 2, 1, 1, 1, 1, 0,
    ])
  })

  it('holdDays — своё число дней на уровень', () => {
    expect(LEVELS.map((l) => l.holdDays)).toEqual([
      7, 7, 7, 7, 7, 7, 7, 5, 3, 7, 5, 3, 7, 5, 3, 1, 7,
    ])
  })

  it('финал «Свобода» (16): 24 ч, лимит 0, без паузы, держать 7 дней', () => {
    const free = LEVELS[LEVEL_COUNT - 1]
    expect(free.level).toBe(16)
    expect(free.title).toBe('Свобода')
    expect(free.intervalMs).toBe(24 * HOUR)
    expect(free.cooldownMs).toBe(0) // паузы нет
    expect(free.maxPerDay).toBe(0)
    expect(free.holdDays).toBe(7)
    expect(free.note).not.toContain('Минимальная пауза')
    expect(free.note).toContain('не более 0 в день')
    expect(free.note).toContain('удержать 7 дней')
  })

  it('подписи уровней совпадают с согласованными', () => {
    expect(LEVELS[0].note).toBe(
      'Промежуток 1 час · Минимальная пауза 30 мин · не более 20 в день · удержать 7 дней',
    )
    expect(LEVELS[1].note).toBe(
      'Промежуток 2 часа · Минимальная пауза 1 час · не более 12 в день · удержать 7 дней',
    )
    expect(LEVELS[8].note).toBe(
      'Промежуток 9 часов · Минимальная пауза 4 часа 30 мин · не более 3 в день · удержать 3 дня',
    )
    expect(LEVELS[15].note).toBe(
      'Промежуток 16 часов · Минимальная пауза 8 часов · не более 1 в день · удержать 1 день',
    )
  })
})
