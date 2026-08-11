import { describe, it, expect } from 'vitest'
import { formatElapsed, formatDuration } from './duration'

const MIN = 60 * 1000
const HOUR = 60 * MIN

describe('formatElapsed — минуты всегда, часы если есть, с русским склонением', () => {
  it('нулевую длительность показывает как 0 минут', () => {
    expect(formatElapsed(0)).toBe('0 минут')
  })

  it('склоняет минуты: 1 / 2 / 5 / 11', () => {
    expect(formatElapsed(1 * MIN)).toBe('1 минута')
    expect(formatElapsed(2 * MIN)).toBe('2 минуты')
    expect(formatElapsed(5 * MIN)).toBe('5 минут')
    expect(formatElapsed(11 * MIN)).toBe('11 минут') // 11 — исключение (forms[2])
  })

  it('показывает часы вместе с минутами (минуты даже нулевые)', () => {
    expect(formatElapsed(1 * HOUR)).toBe('1 час 0 минут')
    expect(formatElapsed(1 * HOUR + 19 * MIN)).toBe('1 час 19 минут')
    expect(formatElapsed(2 * HOUR)).toBe('2 часа 0 минут')
  })
})

describe('formatDuration — компактно, нулевые части опускаем', () => {
  it('нулевую длительность показывает как «нет»', () => {
    expect(formatDuration(0)).toBe('нет')
  })

  it('только минуты, без «0 часов»', () => {
    expect(formatDuration(30 * MIN)).toBe('30 мин')
    expect(formatDuration(45 * MIN)).toBe('45 мин')
  })

  it('целые часы без «0 мин»', () => {
    expect(formatDuration(1 * HOUR)).toBe('1 час')
    expect(formatDuration(2 * HOUR)).toBe('2 часа')
    expect(formatDuration(21 * HOUR)).toBe('21 час')
  })

  it('часы и минуты вместе', () => {
    expect(formatDuration(1 * HOUR + 30 * MIN)).toBe('1 час 30 мин')
  })
})
