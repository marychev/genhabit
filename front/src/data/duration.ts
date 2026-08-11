// Человекочитаемая длительность с русским склонением.

// forms = [1 час, 2 часа, 5 часов]
function plural(n: number, forms: [string, string, string]): string {
  const n10 = n % 10
  const n100 = n % 100
  if (n10 === 1 && n100 !== 11) return forms[0]
  if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return forms[1]
  return forms[2]
}

// "10 часов 19 минут" из миллисекунд (минуты показываем всегда, часы — если есть).
export function formatElapsed(ms: number): string {
  const totalMin = Math.max(0, Math.round(ms / 60000))
  const h = Math.floor(totalMin / 60)
  const m = totalMin % 60
  const parts: string[] = []
  if (h > 0) parts.push(`${h} ${plural(h, ['час', 'часа', 'часов'])}`)
  parts.push(`${m} ${plural(m, ['минута', 'минуты', 'минут'])}`)
  return parts.join(' ')
}

// Компактная длительность для подписей: "1 час", "2 часа 30 мин", "45 мин".
// Нулевые части опускаем; 0 → "нет".
export function formatDuration(ms: number): string {
  const totalMin = Math.max(0, Math.round(ms / 60000))
  if (totalMin === 0) return 'нет'
  const h = Math.floor(totalMin / 60)
  const m = totalMin % 60
  const parts: string[] = []
  if (h > 0) parts.push(`${h} ${plural(h, ['час', 'часа', 'часов'])}`)
  if (m > 0) parts.push(`${m} мин`)
  return parts.join(' ')
}
