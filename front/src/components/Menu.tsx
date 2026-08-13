import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation } from 'react-router-dom'
import { getCurrentLevel } from '../data/progress'
import { useDismissable } from '../hooks/useDismissable'
import './Menu.css'

interface MenuProps {
  open: boolean
  onClose: () => void
}

interface NavItem {
  title: string
  sub?: string
  to?: string // маршрут; если нет — пункт «скоро» (не кликается)
  icon: ReactNode
}

// Иконки навигации (из макета temp/verska/menu.html).
const IC = {
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  history: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 8v4l3 2" />
    </>
  ),
  levels: (
    <>
      <path d="M3 17l6-6 4 4 8-8" />
      <path d="M14 7h7v7" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-2.82 1.17V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15H4.5a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 6 9.4a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 11 4.6V4.5a2 2 0 0 1 4 0v.09A1.65 1.65 0 0 0 18 6.6l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 12v.09Z" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </>
  ),
  book: (
    <>
      <path d="M4 5a2 2 0 0 1 2-2h6v16H6a2 2 0 0 0-2 2V5Z" />
      <path d="M20 5a2 2 0 0 0-2-2h-6v16h6a2 2 0 0 1 2 2V5Z" />
    </>
  ),
}

// Навигация. «Статистику» пока не показываем. Пункты без `to` — заглушки «скоро».
const NAV: NavItem[] = [
  { title: 'Главная', sub: 'Таймер и текущее действие', to: '/app', icon: IC.clock },
  { title: 'История', sub: 'Дни и часы отметок', to: '/history', icon: IC.history },
  { title: 'Полезное', sub: 'Статьи и философия проекта', to: '/library', icon: IC.book },
  { title: 'Уровни', sub: 'Как ужесточаются лимиты', to: '/levels', icon: IC.levels },
  { title: 'Настройки', sub: 'Промежуток, уведомления', to: '/settings', icon: IC.settings },
]

const MORE: NavItem[] = [{ title: 'О приложении', to: '/welcome', icon: IC.info }]

// Боковое меню-«шторка»: статус уровня + навигация. Открывается из Topbar.
// Ведёт себя как модалка: портал, закрытие по Esc / клику по фону, блокировка скролла.
export default function Menu({ open, onClose }: MenuProps) {
  const { pathname } = useLocation()
  useDismissable(open, onClose)

  if (!open) return null

  const current = getCurrentLevel()

  const renderRow = (item: NavItem) => {
    const active = item.to === pathname
    const body = (
      <>
        <svg
          className="menu-row__ic"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {item.icon}
        </svg>
        <span className="menu-row__main">
          <span className="menu-row__title">{item.title}</span>
          {item.sub && <span className="menu-row__sub">{item.sub}</span>}
        </span>
        {item.to ? (
          <svg
            className="menu-row__chevron"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M9 6l6 6-6 6" />
          </svg>
        ) : (
          <span className="menu-row__soon">скоро</span>
        )}
      </>
    )

    if (!item.to) {
      return (
        <div className="menu-row menu-row--disabled" key={item.title} aria-disabled="true">
          {body}
        </div>
      )
    }
    return (
      <Link
        className={`menu-row${active ? ' menu-row--active' : ''}`}
        to={item.to}
        key={item.title}
        onClick={onClose}
        aria-current={active ? 'page' : undefined}
      >
        {body}
      </Link>
    )
  }

  return createPortal(
    <div className="menu-overlay" onClick={onClose}>
      <aside
        className="menu-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Меню"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="menu-head">
          <span className="menu-head__title">Меню</span>
          <button className="icon-btn" type="button" onClick={onClose} aria-label="Закрыть">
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
        </header>

        <div className="menu-body">
          <div className="menu-status">
            <div className="menu-status__lvl">{current.level}</div>
            <div className="menu-status__info">
              <div className="menu-status__t">Уровень {current.level}</div>
              <div className="menu-status__s">{current.note}</div>
            </div>
          </div>

          <div className="menu-section-title">НАВИГАЦИЯ</div>
          <nav className="menu-rows">{NAV.map(renderRow)}</nav>

          <div className="menu-section-title">ЕЩЁ</div>
          <nav className="menu-rows">{MORE.map(renderRow)}</nav>
        </div>
      </aside>
    </div>,
    document.body,
  )
}
