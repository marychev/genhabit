import { exitApp } from '../platform/app'
import './Topbar.css'

interface TopbarProps {
  lastAt: string // «Прошлый раз в …» (— если ещё не было)
  onMenu?: () => void
  onBack?: () => void // если задан — левая кнопка «назад» вместо «закрыть»
}

// Верхняя панель приложения: «Прошлый раз в» + закрыть приложение (или «назад»)
// + меню. Общая для главного экрана, истории и детальной страницы дня.
export default function Topbar({ lastAt, onMenu, onBack }: TopbarProps) {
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
        Прошлый раз в: <b>{lastAt}</b>
      </div>
      <button className="icon-btn menu-btn" type="button" aria-label="Меню" onClick={onMenu}>
        <span />
        <span />
        <span />
      </button>
    </header>
  )
}
