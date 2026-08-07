import { useEffect, useRef } from 'react'

// Поведение «модального» слоя: пока он открыт — закрытие по Esc и блокировка
// скролла фона. onClose держим в ref, чтобы слушатель навешивался один раз на
// открытие, а не пере-навешивался на каждый ре-рендер родителя (onClose обычно
// инлайн-стрелка). Общий для Modal и Menu.
export function useDismissable(open: boolean, onClose: () => void): void {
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
    document.body.style.overflow = 'hidden' // фон не скроллится под слоем
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])
}
