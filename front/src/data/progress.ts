// Прогресс по уровням: какой уровень сейчас, можно ли перейти на следующий.
// Текущий уровень храним в localStorage (как события/онбординг). Переход —
// ручной: пользователь сам жмёт «Перейти», когда готов. Кнопка разблокируется,
// когда выполнены условия уровня (см. canAdvance).
import { LEVELS, LEVEL_COUNT, DAYS_TO_ADVANCE, type Level } from './levels'
import type { HabitEvent } from './events'

// Провизорное правило перехода: удержать промежуток уровня DAYS_TO_ADVANCE дней.
// Точные пороги (например «1 час × 7 дней» для уровня 1) уточним позже.
export { DAYS_TO_ADVANCE }

const KEY = 'genhabit.level'
const DAY = 24 * 60 * 60 * 1000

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

export function setLevelIndex(index: number): number {
  const i = clampIndex(index)
  try {
    localStorage.setItem(KEY, String(i))
  } catch {
    // хранилище недоступно — переживём
  }
  return i
}

// Текущий уровень целиком (для заголовков/меню/кулдауна).
export function getCurrentLevel(): Level {
  return LEVELS[getLevelIndex()]
}

// Сбросить прогресс по уровням (используется при «Сбросить прогресс»).
export function resetLevel(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // переживём
  }
}

// Можно ли перейти со `level` на следующий. ПРОВИЗОРНО: нужно, чтобы за
// последние DAYS_TO_ADVANCE дней все соседние отметки держали промежуток уровня,
// и активность охватывала это окно. Старт и последний уровень — переход закрыт.
// TODO: заменить на согласованные пороги (промежуток × дни, лимиты и т. п.).
export function canAdvance(events: HabitEvent[], level: Level): boolean {
  if (level.level >= LEVEL_COUNT - 1) return false // последний уровень — дальше некуда

  const times = events.map((e) => new Date(e.createdAt).getTime()).sort((a, b) => a - b)
  if (times.length < 2) return false

  // Активность должна охватывать всё окно (иначе рано).
  if (times[times.length - 1] - times[0] < DAYS_TO_ADVANCE * DAY) return false

  // Ни один промежуток между соседними отметками не короче требуемого.
  for (let i = 1; i < times.length; i++) {
    if (times[i] - times[i - 1] < level.intervalMs) return false
  }
  return true
}
