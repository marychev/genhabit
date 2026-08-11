import { describe, it, expect } from 'vitest'
import { plural, days } from './plural'

describe('plural — русское склонение', () => {
  it('one/few/many по последней цифре', () => {
    expect(plural(1, 'день', 'дня', 'дней')).toBe('день')
    expect(plural(2, 'день', 'дня', 'дней')).toBe('дня')
    expect(plural(4, 'день', 'дня', 'дней')).toBe('дня')
    expect(plural(5, 'день', 'дня', 'дней')).toBe('дней')
    expect(plural(7, 'день', 'дня', 'дней')).toBe('дней')
  })

  it('исключение 11–14 — всегда many', () => {
    expect(plural(11, 'день', 'дня', 'дней')).toBe('дней')
    expect(plural(12, 'день', 'дня', 'дней')).toBe('дней')
    expect(plural(14, 'день', 'дня', 'дней')).toBe('дней')
    expect(plural(21, 'день', 'дня', 'дней')).toBe('день') // 21 — one
  })

  it('days() — число со словом', () => {
    expect(days(1)).toBe('1 день')
    expect(days(3)).toBe('3 дня')
    expect(days(7)).toBe('7 дней')
  })
})
