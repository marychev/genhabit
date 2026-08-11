// Уровни программы — единый источник правды.
// Прогрессия строится по правилу: каждый уровень увеличивает минимальный
// промежуток между отметками на час, а кнопка после отметки блокируется на
// половину промежутка (время ожидания). Уровень 0 — «Старт», без ограничений.
import { formatDuration } from './duration'

export interface Level {
  level: number // номер уровня (0 — старт)
  intervalMs: number // минимальный промежуток между отметками
  cooldownMs: number // блокировка кнопки после отметки = промежуток / 2
  title: string // «Старт» / «Уровень N»
  note: string // подпись под уровнем (промежуток · минимальная пауза)
}

const HOUR = 60 * 60 * 1000

// Сколько уровней показываем по умолчанию (включая «Старт»). Список скроллится.
export const LEVEL_COUNT = 20

// Сколько дней нужно удерживать промежуток уровня, чтобы открыть переход дальше.
export const DAYS_TO_ADVANCE = 7

// Промежуток: на Старте (0) — 1 час, дальше растёт на час за уровень (2 ч, 3 ч, …).
// Минимальная пауза-блокировка кнопки после отметки — половина промежутка.
// Переход открывается после удержания промежутка DAYS_TO_ADVANCE дней.
function buildLevel(level: number): Level {
  const intervalMs = (level + 1) * HOUR
  const cooldownMs = Math.floor(intervalMs / 2)
  const title = level === 0 ? 'Старт' : `Уровень ${level}`
  const isLast = level >= LEVEL_COUNT - 1
  const note =
    `Промежуток ${formatDuration(intervalMs)} · Минимальная пауза ${formatDuration(cooldownMs)}` +
    (isLast ? '' : ` · удержать ${DAYS_TO_ADVANCE} дней`)
  return { level, intervalMs, cooldownMs, title, note }
}

// Все уровни: 0..LEVEL_COUNT-1. Промежуток растёт на час за уровень.
export const LEVELS: Level[] = Array.from({ length: LEVEL_COUNT }, (_, i) => buildLevel(i))
