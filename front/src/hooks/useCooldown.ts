import { useEffect, useState } from 'react'

export interface CooldownState {
  locked: boolean // идёт ли ещё кулдаун
  elapsedMs: number // сколько уже прошло (стартовая точка заливки)
  durationMs: number // полная длительность (скорость заливки)
}

// Кулдаун от момента `since` (мс, epoch) длиной `durationMs`. Считается от
// абсолютного времени, поэтому переживает размонтирование/возврат на экран.
// Ре-рендер только на границах (старт и конец) — саму заливку плавно анимирует
// CSS по elapsed/duration, поэтому тикающий таймер не нужен.
export function useCooldown(since: number | null, durationMs: number): CooldownState {
  const compute = (): CooldownState => {
    const elapsed = since == null ? durationMs : Math.min(Date.now() - since, durationMs)
    return { locked: elapsed < durationMs, elapsedMs: elapsed, durationMs }
  }

  const [state, setState] = useState<CooldownState>(compute)

  useEffect(() => {
    const next = compute()
    setState(next)
    if (!next.locked) return
    // один таймер до конца кулдауна — по нему разблокируем кнопку
    const id = setTimeout(() => setState(compute()), durationMs - next.elapsedMs)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [since, durationMs])

  return state
}
