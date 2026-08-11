import { describe, it, expect } from 'vitest'
import { pad2, hhmm, dateKey, longDate } from './time'

describe('pad2', () => {
  it('добивает до двух цифр', () => {
    expect(pad2(0)).toBe('00')
    expect(pad2(3)).toBe('03')
    expect(pad2(12)).toBe('12')
  })
})

describe('hhmm', () => {
  it('форматирует часы:минуты с ведущими нулями', () => {
    expect(hhmm(new Date(2026, 7, 11, 9, 5))).toBe('09:05')
    expect(hhmm(new Date(2026, 7, 11, 23, 59))).toBe('23:59')
  })
})

describe('dateKey', () => {
  it('строит стабильный ключ yyyy-mm-dd (месяц 1-based)', () => {
    expect(dateKey(new Date(2026, 0, 1))).toBe('2026-01-01')
    expect(dateKey(new Date(2026, 7, 11))).toBe('2026-08-11')
  })
})

describe('longDate', () => {
  it('заголовок дня: число, месяц в родительном, короткий день недели', () => {
    // 1 января 2026 — четверг.
    expect(longDate(new Date(2026, 0, 1))).toBe('1 января, чт')
  })
})
