// Уровни программы — единый источник правды.
// Прогрессия: каждый уровень увеличивает минимальный промежуток на час, а кнопка
// после отметки блокируется на половину промежутка. Уровень 0 — «Старт» (1 ч),
// финальный — «Свобода» (24 ч, лимит 0): пройти его = избавиться от привычки.
import { formatDuration } from './duration'

export interface Level {
  level: number // номер уровня (0 — старт)
  intervalMs: number // минимальный промежуток между отметками
  cooldownMs: number // блокировка кнопки после отметки = промежуток / 2
  maxPerDay: number // дневной лимит отметок — условие успеха дня («не более N в день»)
  title: string // «Старт» / «Уровень N»
  note: string // подпись под уровнем (промежуток · пауза · лимит)
}

const HOUR = 60 * 60 * 1000

// Сколько уровней всего (включая «Старт» 0 и финальную «Свободу»). Список скроллится.
export const LEVEL_COUNT = 21

// Сколько дней нужно удерживать уровень, чтобы пройти его.
export const DAYS_TO_ADVANCE = 7

// Сон — константа; в эти часы отметок нет, из окна суток вычитается.
export const SLEEP_HOURS = 4
// Окно бодрствования: столько часов в сутках «под контролем».
export const AWAKE_HOURS = 24 - SLEEP_HOURS // 20 ч

// Финал программы — «Свобода»: сутки без сигарет (промежуток 24 ч, лимит 0).
// Пройти его = избавиться от привычки (дальше — поздравление).
const FINAL_INTERVAL_HOURS = 24

// Промежуток: на Старте (0) — 1 час, дальше растёт на час за уровень (2 ч, 3 ч, …);
// финальный уровень — 24 ч. Минимальная пауза после отметки — половина промежутка
// (у «Свободы» паузы нет: цель 0 сигарет, блокировать нечего).
// Дневной лимит (условие успеха) = окно бодрствования / промежуток: сколько
// отметок максимум влезает в активные сутки (падает с ростом уровня, у финала — 0).
// Уровень пройден после удержания DAYS_TO_ADVANCE дней.
function buildLevel(level: number): Level {
  const isFinal = level === LEVEL_COUNT - 1
  const intervalHours = isFinal ? FINAL_INTERVAL_HOURS : level + 1
  const intervalMs = intervalHours * HOUR
  const cooldownMs = isFinal ? 0 : Math.floor(intervalMs / 2)
  const maxPerDay = isFinal ? 0 : Math.floor(AWAKE_HOURS / intervalHours)
  const title = level === 0 ? 'Старт' : isFinal ? 'Свобода' : `Уровень ${level}`
  const parts = [`Промежуток ${formatDuration(intervalMs)}`]
  if (!isFinal) parts.push(`Минимальная пауза ${formatDuration(cooldownMs)}`)
  parts.push(`не более ${maxPerDay} в день`, `удержать ${DAYS_TO_ADVANCE} дней`)
  return { level, intervalMs, cooldownMs, maxPerDay, title, note: parts.join(' · ') }
}

// Все уровни: 0..LEVEL_COUNT-1. Промежуток растёт на час за уровень.
export const LEVELS: Level[] = Array.from({ length: LEVEL_COUNT }, (_, i) => buildLevel(i))
