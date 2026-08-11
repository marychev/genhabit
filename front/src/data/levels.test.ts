import { describe, it, expect } from 'vitest'
import { LEVELS, LEVEL_COUNT, DAYS_TO_ADVANCE } from './levels'

const HOUR = 60 * 60 * 1000

describe('LEVELS — прогрессия промежутка и паузы', () => {
  it('ровно LEVEL_COUNT уровней', () => {
    expect(LEVELS).toHaveLength(LEVEL_COUNT)
    expect(LEVEL_COUNT).toBe(20)
  })

  it('Старт (0): промежуток 1 час, минимальная пауза 30 мин', () => {
    const start = LEVELS[0]
    expect(start.title).toBe('Старт')
    expect(start.intervalMs).toBe(1 * HOUR)
    expect(start.cooldownMs).toBe(HOUR / 2)
  })

  it('каждый следующий уровень +1 час к промежутку, пауза = промежуток/2', () => {
    for (let i = 0; i < LEVELS.length; i++) {
      expect(LEVELS[i].intervalMs).toBe((i + 1) * HOUR)
      expect(LEVELS[i].cooldownMs).toBe(Math.floor(LEVELS[i].intervalMs / 2))
    }
    expect(LEVELS[1].title).toBe('Уровень 1')
    expect(LEVELS[1].intervalMs).toBe(2 * HOUR)
  })

  it('подпись содержит промежуток, минимальную паузу и «удержать 7 дней»', () => {
    expect(LEVELS[0].note).toBe('Промежуток 1 час · Минимальная пауза 30 мин · удержать 7 дней')
    // Уровень 2 (index 2): промежуток 3 ч, пауза 1 ч 30 мин.
    expect(LEVELS[2].note).toContain('Минимальная пауза 1 час 30 мин')
    expect(LEVELS[2].note).toContain(`удержать ${DAYS_TO_ADVANCE} дней`)
  })

  it('у последнего уровня нет «удержать» — дальше некуда', () => {
    expect(LEVELS[LEVEL_COUNT - 1].note).not.toContain('удержать')
  })
})
