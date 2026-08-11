import { describe, it, expect } from 'vitest'
import { LEVELS, LEVEL_COUNT, DAYS_TO_ADVANCE } from './levels'

const HOUR = 60 * 60 * 1000

describe('LEVELS — прогрессия промежутка и паузы', () => {
  it('ровно LEVEL_COUNT уровней (20 обычных + финал)', () => {
    expect(LEVELS).toHaveLength(LEVEL_COUNT)
    expect(LEVEL_COUNT).toBe(21)
  })

  it('Старт (0): промежуток 1 час, минимальная пауза 30 мин', () => {
    const start = LEVELS[0]
    expect(start.title).toBe('Старт')
    expect(start.intervalMs).toBe(1 * HOUR)
    expect(start.cooldownMs).toBe(HOUR / 2)
  })

  it('обычные уровни (0..19): +1 час к промежутку, пауза = промежуток/2', () => {
    for (let i = 0; i < LEVEL_COUNT - 1; i++) {
      expect(LEVELS[i].intervalMs).toBe((i + 1) * HOUR)
      expect(LEVELS[i].cooldownMs).toBe(Math.floor(LEVELS[i].intervalMs / 2))
    }
    expect(LEVELS[1].title).toBe('Уровень 1')
    expect(LEVELS[1].intervalMs).toBe(2 * HOUR)
  })

  it('дневной лимит = окно бодрствования (20 ч) / промежуток, падает с уровнем', () => {
    expect(LEVELS[0].maxPerDay).toBe(20) // Старт: 20 / 1 ч
    expect(LEVELS[1].maxPerDay).toBe(10) // Уровень 1: 20 / 2 ч
    expect(LEVELS[2].maxPerDay).toBe(6) // Уровень 2: floor(20 / 3 ч)
    expect(LEVELS[19].maxPerDay).toBe(1) // Уровень 19: 20 / 20 ч
  })

  it('финал «Свобода»: 24 ч, лимит 0, без паузы, тоже держать 7 дней', () => {
    const free = LEVELS[LEVEL_COUNT - 1]
    expect(free.level).toBe(20)
    expect(free.title).toBe('Свобода')
    expect(free.intervalMs).toBe(24 * HOUR)
    expect(free.cooldownMs).toBe(0) // паузы нет
    expect(free.maxPerDay).toBe(0)
    expect(free.note).not.toContain('Минимальная пауза')
    expect(free.note).toContain('не более 0 в день')
    expect(free.note).toContain(`удержать ${DAYS_TO_ADVANCE} дней`)
  })

  it('подпись содержит промежуток, минимальную паузу, лимит и «удержать 7 дней»', () => {
    expect(LEVELS[0].note).toBe(
      'Промежуток 1 час · Минимальная пауза 30 мин · не более 20 в день · удержать 7 дней',
    )
    // Уровень 2 (index 2): промежуток 3 ч, пауза 1 ч 30 мин, лимит 6.
    expect(LEVELS[2].note).toContain('Минимальная пауза 1 час 30 мин')
    expect(LEVELS[2].note).toContain('не более 6 в день')
    expect(LEVELS[2].note).toContain(`удержать ${DAYS_TO_ADVANCE} дней`)
  })
})
