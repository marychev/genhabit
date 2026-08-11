// Русское склонение существительного по числу.
// Формы: one — «день» (1, 21, 31…), few — «дня» (2–4, 22–24…), many — «дней» (0, 5–20…).
export function plural(n: number, one: string, few: string, many: string): string {
  const abs = Math.abs(n) % 100
  if (abs > 10 && abs < 20) return many
  const d = abs % 10
  if (d === 1) return one
  if (d >= 2 && d <= 4) return few
  return many
}

// «N дней/дня/день» — число со словом в правильной форме.
export function days(n: number): string {
  return `${n} ${plural(n, 'день', 'дня', 'дней')}`
}
