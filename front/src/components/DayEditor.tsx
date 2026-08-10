import { useState } from 'react'
import Modal from './Modal'
import Button from './Button'
import type { DayHistory } from '../data/history'
import { pad2 } from '../data/time'
import './DayEditor.css'

interface DayEditorProps {
  open: boolean
  day: DayHistory | null // редактируемый день (состояние часов)
  onToggle: (hour: number) => Promise<unknown> // переключить отметку часа
  onClose: () => void
}

// Редактор дня: список всех 24 часов. Тап по часу переключает отметку —
// запись в хранилище делает onToggle (доменный toggleHour). Состояние часов
// читается из реальных событий, поэтому UI и данные не расходятся. Будущие
// часы недоступны: нельзя отметить то, что ещё не наступило.
export default function DayEditor({ open, day, onToggle, onClose }: DayEditorProps) {
  // Пока идёт запись по часу — блокируем повторные тапы по нему.
  const [busy, setBusy] = useState<number | null>(null)

  if (!day) return null

  const toggle = async (h: number, disabled: boolean) => {
    if (disabled || busy !== null) return
    setBusy(h)
    try {
      await onToggle(h)
    } finally {
      setBusy(null)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Редактировать ${day.label}`}
      footer={
        <Button variant="primary" onClick={onClose}>
          Готово
        </Button>
      }
    >
      <p className="day-editor__hint">
        Отметь час, если действие было, но ты забыл его зафиксировать.
      </p>

      <ul className="day-editor__hours">
        {day.hours.map((state, h) => {
          const marked = state === 'marked'
          const disabled = state === 'future' // будущий час нельзя отметить
          return (
            <li key={h}>
              <button
                type="button"
                className={`hour-row${marked ? ' is-marked' : ''}`}
                onClick={() => void toggle(h, disabled)}
                disabled={disabled || busy === h}
                aria-pressed={marked}
              >
                <span className="hour-row__time">{pad2(h)}:00</span>
                <span className="hour-row__state">
                  {marked ? (
                    <span className="hour-row__mark crossmark" aria-hidden />
                  ) : (
                    <span className="hour-row__add">{disabled ? '—' : '+'}</span>
                  )}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </Modal>
  )
}
