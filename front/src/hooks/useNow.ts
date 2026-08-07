import { useEffect, useState } from 'react'

// Живые «часы»: текущий момент, обновляемый раз в stepMs и выровненный по его границе.
// По умолчанию — раз в минуту (в UI показываем только ЧЧ:ММ и длительность в минутах),
// поэтому чаще тикать незачем. Выравнивание даёт смену времени ровно на границе минуты.
export function useNow(stepMs = 60000): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined
    // первый тик — на ближайшей границе шага (напр. в :00 секунд), дальше ровно раз в stepMs
    const align = stepMs - (Date.now() % stepMs)
    const timeout = setTimeout(() => {
      setNow(new Date())
      interval = setInterval(() => setNow(new Date()), stepMs)
    }, align)
    return () => {
      clearTimeout(timeout)
      if (interval) clearInterval(interval)
    }
  }, [stepMs])
  return now
}
