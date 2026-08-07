import './Topbar.css'

interface TopbarProps {
  lastAt: string // «Прошлый раз в …» (— если ещё не было)
  onMenu?: () => void
}

// Верхняя панель приложения: «Прошлый раз в» + кнопка-меню.
// Общая для главного экрана и истории.
export default function Topbar({ lastAt, onMenu }: TopbarProps) {
  return (
    <header className="topbar">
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
