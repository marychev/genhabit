// Прогресс по уровням: какой уровень сейчас, можно ли перейти на следующий.
// Текущий уровень и дату его начала храним в localStorage (как события). Переход
// ручной: пользователь сам жмёт «Перейти», когда готов; кнопка разблокируется,
// когда выполнено правило уровня (см. evaluateLevel / levelStatus).
import { LEVELS, LEVEL_COUNT, type Level } from './levels'
import type { HabitEvent } from './events'
import { dateKey, startOfDay } from './time'

const KEY = 'genhabit.level'
const KEY_START = 'genhabit.level.startedAt' // ISO-дата начала текущего уровня
const KEY_OFFERED = 'genhabit.level.advanceOffered' // индекс уровня, для которого уже показали окно перехода
const KEY_FREEDOM = 'genhabit.freedom.celebrated' // поздравление с прохождением финала уже показано
const KEY_ORIGIN = 'genhabit.origin' // якорь начала отсчёта (ISO, 00:00) — учёт стажа до установки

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

// Смена уровня перезапускает отсчёт 7 дней с нуля — фиксируем момент начала.
export function setLevelIndex(index: number): number {
  const i = clampIndex(index)
  try {
    localStorage.setItem(KEY, String(i))
    localStorage.setItem(KEY_START, new Date().toISOString())
  } catch {
    // хранилище недоступно — переживём
  }
  return i
}

// Когда начался текущий уровень (ISO) — точка отсчёта окна прохождения.
// null для «Старта» до первой смены уровня: тогда отсчёт идёт от первой активности.
export function getLevelStartedAt(): string | null {
  try {
    return localStorage.getItem(KEY_START)
  } catch {
    return null
  }
}

// Текущий уровень целиком (для заголовков/меню/кулдауна).
export function getCurrentLevel(): Level {
  return LEVELS[getLevelIndex()]
}

// Сбросить прогресс по уровням (используется при «Сбросить прогресс»).
export function resetLevel(): void {
  try {
    localStorage.removeItem(KEY)
    localStorage.removeItem(KEY_START)
    localStorage.removeItem(KEY_OFFERED)
    localStorage.removeItem(KEY_FREEDOM)
    localStorage.removeItem(KEY_ORIGIN)
  } catch {
    // переживём
  }
}

// Якорь начала отсчёта (ms, 00:00) или null. Это АБСОЛЮТНАЯ дата — учёт стажа
// «до установки». В отличие от относительного сдвига, она не «уползает», когда
// добавленный день заполняют отметками (его дата становится первой активностью).
function getOriginAnchor(): number | null {
  try {
    const raw = localStorage.getItem(KEY_ORIGIN)
    if (raw == null) return null
    const t = new Date(raw).getTime()
    return Number.isFinite(t) ? t : null
  } catch {
    return null
  }
}

// Эффективное начало отсчёта: самое раннее из якоря и первой активности
// (иначе — сегодня). Общая точка отсчёта для истории и серии чистых дней.
export function getOriginStart(events: HabitEvent[], now: number = Date.now()): number {
  const earliest = Math.min(getOriginAnchor() ?? Infinity, firstEventTime(events) ?? Infinity)
  return startOfDay(Number.isFinite(earliest) ? earliest : now).getTime()
}

// Добавить один пустой день «До»: сдвигает якорь начала на день назад от текущего
// начала отсчёта и фиксирует его абсолютной датой. Нужна неделя — жмём несколько раз.
export function addDayBefore(events: HabitEvent[], now: number = Date.now()): void {
  const prev = shiftDaysBack(getOriginStart(events, now), 1)
  try {
    localStorage.setItem(KEY_ORIGIN, new Date(prev).toISOString())
  } catch {
    // хранилище недоступно — переживём
  }
}

// Показывали ли уже окно «уровень пройден» для этого уровня. Нужно, чтобы окно
// не выскакивало на каждое нажатие кнопки, пока уровень остаётся пройденным.
// При переходе на новый уровень флаг хранит старый индекс → для нового уровня
// вернёт false, и окно снова покажется, когда тот будет пройден.
export function isAdvanceOffered(levelIndex: number): boolean {
  try {
    return localStorage.getItem(KEY_OFFERED) === String(levelIndex)
  } catch {
    return false
  }
}

export function markAdvanceOffered(levelIndex: number): void {
  try {
    localStorage.setItem(KEY_OFFERED, String(levelIndex))
  } catch {
    // переживём
  }
}

// Показывали ли уже поздравление с прохождением финала (чтобы не всплывало каждый
// раз). Сбрасывается вместе с прогрессом.
export function isFreedomCelebrated(): boolean {
  try {
    return localStorage.getItem(KEY_FREEDOM) === '1'
  } catch {
    return false
  }
}

export function markFreedomCelebrated(): void {
  try {
    localStorage.setItem(KEY_FREEDOM, '1')
  } catch {
    // переживём
  }
}

// Сдвинуть метку на `days` суток назад (через календарь — устойчиво к переходам
// летнего времени, в отличие от вычитания фиксированных миллисекунд).
function shiftDaysBack(t: number, days: number): number {
  if (days <= 0) return t
  const d = new Date(t)
  d.setDate(d.getDate() - days)
  return d.getTime()
}

// Время самой ранней активности (ms) или null. Общий помощник — используется и
// историей (для точки отсчёта календаря), не только прогрессом.
export function firstEventTime(events: HabitEvent[]): number | null {
  let min: number | null = null
  for (const e of events) {
    const t = new Date(e.createdAt).getTime()
    if (min == null || t < min) min = t
  }
  return min
}

// Число отметок по дням (ключ yyyy-mm-dd). Считается один раз и переиспользуется
// для оценки нескольких уровней (см. getReachableIndex) — Map не зависит от уровня.
function countPerDay(events: HabitEvent[]): Map<string, number> {
  const perDay = new Map<string, number>()
  for (const e of events) {
    const key = dateKey(new Date(e.createdAt))
    perDay.set(key, (perDay.get(key) ?? 0) + 1)
  }
  return perDay
}

// Дни, «проваленные» по правилу уровня — ключи yyyy-mm-dd. Пока проверяем ТОЛЬКО
// дневной лимит: день провален, если отметок за сутки больше maxPerDay (для
// «Свободы» maxPerDay=0 — любая отметка провал). Минимальная пауза (промежуток)
// на прохождение уровня не влияет — она лишь блокирует кнопку после отметки.
// Пустой день (0 отметок) — чистый. Можно передать готовую карту perDay.
export function violatedDays(
  events: HabitEvent[],
  level: Level,
  perDay: Map<string, number> = countPerDay(events),
): Set<string> {
  const bad = new Set<string>()
  for (const [key, n] of perDay) if (n > level.maxPerDay) bad.add(key)
  return bad
}

export interface LevelStatus {
  completed: boolean // условие уровня выполнено (для финала = «Свобода» достигнута)
  passed: boolean // можно перейти на следующий = completed И не финал
  cleanStreak: number // сколько чистых дней подряд держится сейчас (для «X/7»)
  chanceSpent: boolean // единственный шанс на исправление уже потрачен
  isLast: boolean // финальный уровень — перехода дальше нет
}

// Оценка прохождения уровня по ЗАВЕРШЁННЫМ дням окна [from … вчера]. Правило:
// нужно level.holdDays чистых дней подряд; допускается один сорванный день
// (предупреждение), второй срыв обнуляет серию и возвращает шанс новой серии.
// Сегодняшний день не оцениваем — он ещё не закрыт.
// Серия чистых дней подряд в окне [from … вчера] (сегодня ещё не закрыт). Один
// сорванный день прощается (предупреждение, серия сохраняется), второй — обнуляет
// серию и возвращает шанс. `bad` — множество провальных дней по правилу уровня.
function cleanDayStreak(bad: Set<string>, from: number, now: number): { streak: number; chanceSpent: boolean } {
  const end = startOfDay(now)
  end.setDate(end.getDate() - 1) // вчера — последний завершённый день
  const cur = startOfDay(from)
  let streak = 0
  let chanceSpent = false
  while (cur <= end) {
    if (!bad.has(dateKey(cur))) {
      streak++
    } else if (!chanceSpent) {
      chanceSpent = true // первый срыв: предупреждение, серия сохраняется
    } else {
      streak = 0
      chanceSpent = false // второй срыв: серия обнулилась, шанс вернулся
    }
    cur.setDate(cur.getDate() + 1) // безопасно к переходам летнего времени
  }
  return { streak, chanceSpent }
}

export function evaluateLevel(
  events: HabitEvent[],
  level: Level,
  from: number,
  now: number,
  perDay?: Map<string, number>,
): LevelStatus {
  const isLast = level.level >= LEVEL_COUNT - 1
  const bad = violatedDays(events, level, perDay)
  const { streak, chanceSpent } = cleanDayStreak(bad, from, now)
  const completed = streak >= level.holdDays
  // passed = условие выполнено И есть куда переходить (на финале перехода нет —
  // его выполнение = «Свобода», это ловят через completed + isLast, а не passed).
  return { completed, passed: completed && !isLast, cleanStreak: streak, chanceSpent, isLast }
}

// Точка отсчёта окна прохождения: дата начала текущего уровня из хранилища, а для
// «Старта» (даты ещё нет) — день первой активности. Общая для levelStatus и перескока.
function levelWindowStart(events: HabitEvent[], now: number): number {
  const started = getLevelStartedAt()
  if (started != null) return new Date(started).getTime()
  // «Старт»: отсчёт от эффективного начала (первая активность или якорь «дней До»).
  return getOriginStart(events, now)
}

// Статус текущего уровня для UI.
export function levelStatus(events: HabitEvent[], level: Level, now: Date = new Date()): LevelStatus {
  return evaluateLevel(events, level, levelWindowStart(events, now.getTime()), now.getTime())
}

// Полная сводка прогресса по ТЕКУЩЕМУ уровню — для настроек и любых экранов,
// где надо показать «где я сейчас»: выполнено ли условие перехода, серия чистых
// дней, сколько ещё держать, потрачен ли шанс. Собрана поверх levelStatus.
export interface LevelProgress {
  level: Level // текущий уровень целиком (title, note, holdDays, maxPerDay …)
  index: number // его индекс (0 — «Старт»)
  canAdvance: boolean // условие выполнено — можно перейти на следующий
  isLast: boolean // финальный уровень — переходить дальше некуда
  cleanStreak: number // чистых дней подряд держится сейчас
  daysLeft: number // сколько ещё держать (0, если условие уже выполнено)
  chanceSpent: boolean // единственный шанс на сорванный день уже потрачен
  percent: number // 0..100 — доля прогресса (cleanStreak / holdDays)
}

// Самый высокий уровень, правило которого УЖЕ выполнено текущим окном — то есть
// человек курил заметно меньше лимита и может перескочить вперёд. Точка отсчёта —
// та же, что у текущего уровня (дата начала / первая активность). Возвращает индекс
// цели прыжка; равен текущему, если перескакивать некуда. В «Свободу» (финал)
// перескочить нельзя — evaluateLevel для неё всегда passed=false (её берут вручную).
export function getReachableIndex(events: HabitEvent[], now: Date = new Date()): number {
  const current = getLevelIndex()
  const from = levelWindowStart(events, now.getTime())
  const perDay = countPerDay(events) // общий для всех уровней — считаем один раз
  let target = current
  for (let x = current + 1; x < LEVEL_COUNT; x++) {
    if (evaluateLevel(events, LEVELS[x], from, now.getTime(), perDay).passed) target = x
  }
  return target
}

export function getLevelProgress(events: HabitEvent[], now: Date = new Date()): LevelProgress {
  const index = getLevelIndex()
  const level = LEVELS[index]
  const status = levelStatus(events, level, now)
  const holdDays = level.holdDays
  const daysLeft = status.passed ? 0 : Math.max(0, holdDays - status.cleanStreak)
  const percent = holdDays > 0 ? Math.min(100, Math.round((status.cleanStreak / holdDays) * 100)) : 0
  return {
    level,
    index,
    canAdvance: status.passed,
    isLast: status.isLast,
    cleanStreak: status.cleanStreak,
    daysLeft,
    chanceSpent: status.chanceSpent,
    percent,
  }
}
