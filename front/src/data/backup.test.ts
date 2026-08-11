import { describe, it, expect } from 'vitest'
import { buildBackup, parseBackup, BACKUP_VERSION } from './backup'
import type { HabitEvent } from './events'

const events: HabitEvent[] = [
  { id: 'a', createdAt: '2026-08-01T09:00:00.000Z' },
  { id: 'b', createdAt: '2026-08-02T10:30:00.000Z', note: 'привет' },
]

describe('buildBackup', () => {
  it('собирает версионированный объект с историей и уровнем', () => {
    const b = buildBackup(events, 3, '2026-08-11T12:00:00.000Z')
    expect(b).toEqual({
      app: 'genhabit',
      version: BACKUP_VERSION,
      exportedAt: '2026-08-11T12:00:00.000Z',
      level: 3,
      events,
    })
  })
})

describe('parseBackup — round-trip и валидация', () => {
  it('разбирает то, что собрал buildBackup', () => {
    const text = JSON.stringify(buildBackup(events, 3, '2026-08-11T12:00:00.000Z'))
    const parsed = parseBackup(text)
    expect(parsed.level).toBe(3)
    expect(parsed.events).toEqual(events)
  })

  it('битый JSON → понятная ошибка', () => {
    expect(() => parseBackup('{не json')).toThrow(/JSON/)
  })

  it('чужой файл (app ≠ genhabit) → ошибка', () => {
    expect(() => parseBackup(JSON.stringify({ app: 'other', events: [] }))).toThrow(/бэкап GenHabit/)
  })

  it('нет массива events → ошибка', () => {
    expect(() => parseBackup(JSON.stringify({ app: 'genhabit' }))).toThrow(/списка отметок/)
  })

  it('пропускает битые отметки, сохраняет note', () => {
    const text = JSON.stringify({
      app: 'genhabit',
      events: [
        { id: 'ok', createdAt: '2026-08-01T09:00:00.000Z', note: 'n' },
        { id: 'нет-даты' },
        { createdAt: '2026-08-01T09:00:00.000Z' }, // нет id
        { id: 'плохая-дата', createdAt: 'не дата' },
      ],
    })
    const parsed = parseBackup(text)
    expect(parsed.events).toEqual([{ id: 'ok', createdAt: '2026-08-01T09:00:00.000Z', note: 'n' }])
  })

  it('level = null, если его нет или он не число', () => {
    expect(parseBackup(JSON.stringify({ app: 'genhabit', events: [] })).level).toBeNull()
    expect(parseBackup(JSON.stringify({ app: 'genhabit', events: [], level: 'x' })).level).toBeNull()
  })
})
