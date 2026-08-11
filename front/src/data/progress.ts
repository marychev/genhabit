// Прогресс по уровням: какой уровень сейчас, можно ли перейти на следующий.
// Текущий уровень и дату его начала храним в localStorage (как события). Переход
// ручной: пользователь сам жмёт «Перейти», когда готов; кнопка разблокируется,
// когда выполнено правило уровня (см. evaluateLevel / canAdvance).
import { LEVELS, LEVEL_COUNT, type Level } from './levels'
import type { HabitEvent } from './events'
import { dateKey } from './time'

const KEY = 'genhabit.level'
const KEY_START = 'genhabit.level.startedAt' // ISO-дата начала текущего уровня

function clampIndex(n: number): number {
  if (!Number.isFinite(n)) return 0
  return Math.min(LEVEL_COUNT - 1, Math.max(0, Math.floor(n)))
}

export function getLevelIndex(): number {
  try {
    const raw = localStorage.getItem(KEY)
    return raw == null ? 0 : clampIndex(Number(raw))
  } catch {
    return 0
  }
}

// Смена уровня перезапускает отсчёт 7 дней с нуля — фиксируем момент начала.
export function setLevelIndex(index: number): number {
  const i = clampIndex(index)
  try {
    localStorage.setItem(KEY, String(i))
    localStorage.setItem(KEY_START, new Date().toISOString())
  } catch {
    // хранилище недоступно — переживём
  }
  return i
}

// Когда начался текущий уровень (ISO) — точка отсчёта окна прохождения.
// null для «Старта» до первой смены уровня: тогда отсчёт идёт от первой активности.
export function getLevelStartedAt(): string | null {
  try {
    return localStorage.getItem(KEY_START)
  } catch {
    return null
  }
}

// Текущий уровень целиком (для заголовков/меню/кулдауна).
export function getCurrentLevel(): Level {
  return LEVELS[getLevelIndex()]
}

// Сбросить прогресс по уровням (используется при «Сбросить прогресс»).
export function resetLevel(): void {
  try {
    localStorage.removeItem(KEY)
    localStorage.removeItem(KEY_START)
  } catch {
    // переживём
  }
}

// Начало суток (00:00) для метки времени — локально.
function startOfDay(t: number): Date {
  const d = new Date(t)
  d.setHours(0, 0, 0, 0)
  return d
}

function firstEventTime(events: HabitEvent[]): number | null {
  let min: number | null = null
  for (const e of events) {
    const t = new Date(e.createdAt).getTime()
    if (min == null || t < min) min = t
  }
  return min
}

// Дни, «проваленные» по правилу уровня — ключи yyyy-mm-dd. Пока проверяем ТОЛЬКО
// дневной лимит: день провален, если отметок за сутки больше maxPerDay (для
// «Свободы» maxPerDay=0 — любая отметка провал). Минимальная пауза (промежуток)
// на прохождение уровня не влияет — она лишь блокирует кнопку после отметки.
// Пустой день (0 отметок) — чистый.
export function violatedDays(events: HabitEvent[], level: Level): Set<string> {
  const bad = new Set<string>()
  const perDay = new Map<string, number>()
  for (const e of events) {
    const key = dateKey(new Date(e.createdAt))
    perDay.set(key, (perDay.get(key) ?? 0) + 1)
  }
  for (const [key, n] of perDay) if (n > level.maxPerDay) bad.add(key)
  return bad
}

export interface LevelStatus {
  passed: boolean // правило выполнено — «Перейти» открыт
  cleanStreak: number // сколько чистых дней подряд держится сейчас (для «X/7»)
  chanceSpent: boolean // единственный шанс на исправление уже потрачен
  isLast: boolean // финальный уровень — перехода дальше нет
}

// Оценка прохождения уровня по ЗАВЕРШЁННЫМ дням окна [from … вчера]. Правило:
// нужно level.holdDays чистых дней подряд; допускается один сорванный день
// (предупреждение), второй срыв обнуляет серию и возвращает шанс новой серии.
// Сегодняшний день не оцениваем — он ещё не закрыт.
export function evaluateLevel(
  events: HabitEvent[],
  level: Level,
  from: number,
  now: number,
): LevelStatus {
  const isLast = level.level >= LEVEL_COUNT - 1
  if (isLast) return { passed: false, cleanStreak: 0, chanceSpent: false, isLast }

  const bad = violatedDays(events, level)
  const end = startOfDay(now)
  end.setDate(end.getDate() - 1) // вчера — последний завершённый день
  const cur = startOfDay(from)

  let streak = 0
  let chanceSpent = false
  while (cur <= end) {
    if (!bad.has(dateKey(cur))) {
      streak++
    } else if (!chanceSpent) {
      chanceSpent = true // первый срыв: предупреждение, серия сохраняется
    } else {
      streak = 0
      chanceSpent = false // второй срыв: серия обнулилась, шанс вернулся
    }
    cur.setDate(cur.getDate() + 1) // безопасно к переходам летнего времени
  }
  return { passed: streak >= level.holdDays, cleanStreak: streak, chanceSpent, isLast }
}

// Статус текущего уровня для UI: точка отсчёта — дата начала уровня из хранилища,
// а для «Старта» (даты ещё нет) — день первой активности.
export function levelStatus(events: HabitEvent[], level: Level, now: Date = new Date()): LevelStatus {
  const started = getLevelStartedAt()
  const from = started != null ? new Date(started).getTime() : firstEventTime(events) ?? now.getTime()
  return evaluateLevel(events, level, from, now.getTime())
}

// Можно ли перейти на следующий уровень (для кнопки «Перейти»).
export function canAdvance(events: HabitEvent[], level: Level): boolean {
  return levelStatus(events, level).passed
}
