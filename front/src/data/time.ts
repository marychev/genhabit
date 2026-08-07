// Форматирование времени — единый помощник для всех экранов.
// Раньше эта логика дублировалась в ClockButton, HistoryPage и history.ts.

export function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

// Дата → "ЧЧ:ММ".
export function hhmm(d: Date): string {
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}
