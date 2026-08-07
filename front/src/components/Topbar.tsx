import { exitApp } from '../platform/app'
import './Topbar.css'

interface TopbarProps {
  lastAt: string // «Прошлый раз в …» (— если ещё не было)
  onMenu?: () => void
}

// Верхняя панель приложения: «Прошлый раз в» + закрыть приложение + меню.
// Общая для главного экрана и истории.
export default function Topbar({ lastAt, onMenu }: TopbarProps) {
  return (
    <header className="topbar">
      <button
        className="icon-btn"
        type="button"
        aria-label="Закрыть приложение"
        onClick={() => void exitApp()}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <path d="M6 6l12 12M18 6L6 18" />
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
