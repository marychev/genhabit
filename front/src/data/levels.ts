// Уровни программы — единый источник правды.
// Прогрессия: каждый уровень увеличивает минимальный промежуток на час, а кнопка
// после отметки блокируется на половину промежутка. Уровень 0 — «Старт» (1 ч),
// финальный — «Свобода» (24 ч, лимит 0): пройти его = избавиться от привычки.
// Дневной лимит («не более N в день») и число дней удержания — заданы вручную
// по уровням (MAX_PER_DAY / HOLD_DAYS), а не формулой.
import { formatDuration } from './duration'
import { days } from './plural'

export interface Level {
  level: number // номер уровня (0 — старт)
  intervalMs: number // минимальный промежуток между отметками (= блокировка «next at»)
  cooldownMs: number // блокировка кнопки после отметки = промежуток / 2
  maxPerDay: number // дневной лимит отметок — условие успеха дня («не более N в день»)
  holdDays: number // сколько чистых дней подряд нужно, чтобы пройти уровень
  title: string // «Старт» / «Уровень N» / «Свобода»
  note: string // подпись под уровнем (промежуток · пауза · лимит · держать)
}

const HOUR = 60 * 60 * 1000

// Сколько уровней всего (включая «Старт» 0 и финальную «Свободу» 16). Список скроллится.
export const LEVEL_COUNT = 17

// Дневной лимит отметок по уровням (индекс = номер уровня). Условие успеха дня:
// отметок за сутки должно быть НЕ больше этого числа. У финала — 0 (совсем без сигарет).
const MAX_PER_DAY = [20, 12, 9, 7, 5, 4, 3, 3, 3, 2, 2, 2, 1, 1, 1, 1, 0]

// Сколько чистых дней подряд держать каждый уровень (индекс = номер уровня).
// Ранние — по неделе, дальше планка снижается циклами; финал — символический рывок.
const HOLD_DAYS = [7, 7, 7, 7, 7, 7, 7, 5, 3, 7, 5, 3, 7, 5, 3, 1, 7]

// Финал программы — «Свобода»: сутки без сигарет (промежуток 24 ч, лимит 0).
// Пройти его = избавиться от привычки (дальше — поздравление).
const FINAL_INTERVAL_HOURS = 24

// Промежуток: на Старте (0) — 1 час, дальше растёт на час за уровень (2 ч … 16 ч);
// финальный уровень — 24 ч. Минимальная пауза после отметки — половина промежутка
// (у «Свободы» паузы нет: цель 0 сигарет, блокировать нечего). Лимит и число дней
// удержания берём из таблиц выше. Уровень пройден после holdDays чистых дней подряд.
function buildLevel(level: number): Level {
  const isFinal = level === LEVEL_COUNT - 1
  const intervalHours = isFinal ? FINAL_INTERVAL_HOURS : level + 1
  const intervalMs = intervalHours * HOUR
  const cooldownMs = isFinal ? 0 : Math.floor(intervalMs / 2)
  const maxPerDay = MAX_PER_DAY[level]
  const holdDays = HOLD_DAYS[level]
  const title = level === 0 ? 'Старт' : isFinal ? 'Свобода' : `Уровень ${level}`
  const parts = [`Промежуток ${formatDuration(intervalMs)}`]
  if (!isFinal) parts.push(`Минимальная пауза ${formatDuration(cooldownMs)}`)
  parts.push(`не более ${maxPerDay} в день`, `удержать ${days(holdDays)}`)
  return { level, intervalMs, cooldownMs, maxPerDay, holdDays, title, note: parts.join(' · ') }
}

// Все уровни: 0..LEVEL_COUNT-1. Промежуток растёт на час за уровень.
export const LEVELS: Level[] = Array.from({ length: LEVEL_COUNT }, (_, i) => buildLevel(i))
