import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import './Modal.css'

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string // заголовок в шапке (по центру)
  children: ReactNode
  footer?: ReactNode // «липкая» нижняя область, обычно CTA-кнопка
}

// Универсальная модалка приложения: бэкдроп + панель через портал.
// Закрывается по кнопке «назад», клику по фону и Esc. Переиспользуется
// на разных экранах (материал/рекомендация, подсказки онбординга и т.д.).
export default function Modal({ open, onClose, title, children, footer }: ModalProps) {
  // Держим onClose в ref, чтобы слушатель Esc навешивался один раз на открытие,
  // а не пере-навешивался на каждый ре-рендер родителя (onClose обычно инлайн-стрелка).
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden' // фон не скроллится под модалкой
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal-head">
          <button className="icon-btn" type="button" onClick={onClose} aria-label="Назад">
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
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          {title && <span className="modal-title">{title}</span>}
          <span aria-hidden />
        </header>

        <div className="modal-body">{children}</div>

        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}
