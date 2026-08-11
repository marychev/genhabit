import { exitApp } from '../platform/app'
import { getCurrentLevel } from '../data/progress'
import { hhmm } from '../data/time'
import './Topbar.css'

interface TopbarProps {
  lastDate: Date | null // момент прошлой отметки (null — ещё не было)
  onMenu?: () => void
  onBack?: () => void // если задан — левая кнопка «назад» вместо «закрыть»
}

// Верхняя панель приложения: «Прошлый раз в» + «Следующий в» + закрыть
// приложение (или «назад») + меню. Общая для всех экранов, поэтому оба времени
// считаются здесь один раз (а не дублируются на каждой странице).
// «Следующий в» = прошлый раз + Промежуток текущего уровня (level.intervalMs).
export default function Topbar({ lastDate, onMenu, onBack }: TopbarProps) {
  const lastAt = lastDate ? hhmm(lastDate) : '—'
  const nextAt = lastDate ? hhmm(new Date(lastDate.getTime() + getCurrentLevel().intervalMs)) : '—'
  // Левая кнопка: «назад» (если задан onBack) или «закрыть приложение».
  const back = !!onBack
  return (
    <header className="topbar">
      <button
        className="icon-btn"
        type="button"
        aria-label={back ? 'Назад' : 'Закрыть приложение'}
        onClick={back ? onBack : () => void exitApp()}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={back ? 'M15 18l-6-6 6-6' : 'M6 6l12 12M18 6L6 18'} />
        </svg>
      </button>
      <div className="last-time">
        <span>
          Прошлый раз в: <b>{lastAt}</b>
        </span>
        <span className="next-time">
          Следующий в: <b>{nextAt}</b>
        </span>
      </div>
      <button className="icon-btn menu-btn" type="button" aria-label="Меню" onClick={onMenu}>
        <span />
        <span />
        <span />
      </button>
    </header>
  )
}
