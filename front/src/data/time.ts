// Форматирование времени — единый помощник для всех экранов.
// Раньше эта логика дублировалась в ClockButton, HistoryPage и history.ts.

export function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

// Дата → "ЧЧ:ММ".
export function hhmm(d: Date): string {
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

// Дата → "yyyy-mm-dd" — стабильный ключ дня (React-ключи, сопоставление событий).
export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

// Начало суток (00:00) локально — из Date или ms-метки. Общий помощник для
// истории и прогресса (раньше дублировался в history.ts и progress.ts).
export function startOfDay(d: Date | number): Date {
  const out = new Date(d)
  out.setHours(0, 0, 0, 0)
  return out
}

const MONTHS_GEN = [
  'января', 'февраля', 'марта', 'апреля', 'мая', 'июня',
  'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря',
]
const WEEKDAYS_SHORT = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб']

// Дата → "7 августа, чт" — заголовок дня на детальной странице.
export function longDate(d: Date): string {
  return `${d.getDate()} ${MONTHS_GEN[d.getMonth()]}, ${WEEKDAYS_SHORT[d.getDay()]}`
}
