import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { exitApp } from '../platform/app'
import { getCurrentLevel, levelStatus } from '../data/progress'
import { hhmm } from '../data/time'
import { useEvents } from '../hooks/useEvents'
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
  const level = getCurrentLevel()
  const lastAt = lastDate ? hhmm(lastDate) : '—'
  const nextAt = lastDate ? hhmm(new Date(lastDate.getTime() + level.intervalMs)) : '—'
  // Условие уровня выполнено — показываем в шапке ссылку «повысить уровень».
  // Считаем здесь (а не прокидываем пропом через 7 страниц): флаг меняется лишь на
  // границе суток и при смене уровня, а шапка перемонтируется на каждой навигации.
  const { events } = useEvents()
  const canAdvance = useMemo(() => levelStatus(events, level).passed, [events, level])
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
          Прошлый в: <b>{lastAt}</b>
        </span>
        <span className="next-time">
          Следующий в: <b>{nextAt}</b>
        </span>
      </div>
      <div className="topbar__right">
        {canAdvance && (
          <Link className="level-up" to="/levels" title="Условие уровня выполнено — можно перейти дальше">
            Уровень ↑
          </Link>
        )}
        <button className="icon-btn menu-btn" type="button" aria-label="Меню" onClick={onMenu}>
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  )
}
