import { useState } from 'react'
import Modal from './Modal'
import Button from './Button'
import type { DayHistory } from '../data/history'
import { type HabitEvent, type HabitEventPatch } from '../data/events'
import { hhmm, pad2 } from '../data/time'
import './DayEditor.css'

interface DayEditorProps {
  open: boolean
  day: DayHistory | null // редактируемый день (часы + отметки по часам)
  onAdd: (hour: number) => Promise<unknown> // добавить отметку в этот час дня
  onRemove: (id: string) => Promise<unknown> // удалить конкретную отметку
  onUpdate: (id: string, patch: HabitEventPatch) => Promise<unknown> // время/коммент
  onClose: () => void
}

// Редактор дня: список всех 24 часов. У часа с отметками — раскрывающийся
// список событий, где у каждого можно поправить время, добавить комментарий
// или удалить его; плюс «добавить ещё». Пустой час добавляет первую отметку
// по «+». Будущие часы недоступны: нельзя отметить то, что ещё не наступило.
export default function DayEditor({ open, day, onAdd, onRemove, onUpdate, onClose }: DayEditorProps) {
  const [openHour, setOpenHour] = useState<number | null>(null) // раскрытый час
  const [busy, setBusy] = useState(false) // идёт добавление/удаление

  if (!day) return null

  const run = async (op: () => Promise<unknown>) => {
    if (busy) return
    setBusy(true)
    try {
      await op()
    } finally {
      setBusy(false)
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
          const bucket = day.eventsByHour[h]
          const expanded = marked && openHour === h
          return (
            <li key={h}>
              <button
                type="button"
                className={`hour-row${marked ? ' is-marked' : ''}`}
                // отмеченный час раскрывает список; пустой — сразу добавляет отметку
                onClick={() =>
                  marked ? setOpenHour(expanded ? null : h) : void run(() => onAdd(h))
                }
                disabled={disabled || busy}
                aria-expanded={marked ? expanded : undefined}
              >
                <span className="hour-row__time">{pad2(h)}:00</span>
                <span className="hour-row__state">
                  {marked ? (
                    <span className="hour-row__mark crossmark" aria-hidden>
                      {bucket.length > 1 && (
                        <span className="hour-row__count count-badge">{bucket.length}</span>
                      )}
                    </span>
                  ) : (
                    <span className="hour-row__add">{disabled ? '—' : '+'}</span>
                  )}
                </span>
              </button>

              {expanded && (
                <ul className="hour-events">
                  {bucket.map((e) => (
                    <EventRow
                      key={e.id}
                      event={e}
                      dayDate={day.date}
                      onUpdate={onUpdate}
                      onRemove={(id) => void run(() => onRemove(id))}
                      disabled={busy}
                    />
                  ))}
                  <li>
                    <button
                      type="button"
                      className="hour-events__add"
                      onClick={() => void run(() => onAdd(h))}
                      disabled={busy}
                    >
                      + добавить ещё
                    </button>
                  </li>
                </ul>
              )}
            </li>
          )
        })}
      </ul>
    </Modal>
  )
}

interface EventRowProps {
  event: HabitEvent
  dayDate: Date // день отметки — база для нового времени
  onUpdate: (id: string, patch: HabitEventPatch) => Promise<unknown>
  onRemove: (id: string) => void
  disabled: boolean
}

// Одна отметка: время (input type=time), комментарий и удаление.
// Время пишется сразу при изменении; комментарий — по потере фокуса
// (чтобы не писать в хранилище на каждую букву).
function EventRow({ event, dayDate, onUpdate, onRemove, disabled }: EventRowProps) {
  const [note, setNote] = useState(event.note ?? '')

  const changeTime = (value: string) => {
    const [hh, mm] = value.split(':').map(Number)
    if (Number.isNaN(hh) || Number.isNaN(mm)) return
    const at = new Date(dayDate)
    at.setHours(hh, mm, 0, 0)
    void onUpdate(event.id, { createdAt: at.toISOString() })
  }

  const commitNote = () => {
    const next = note.trim()
    if (next !== (event.note ?? '')) onUpdate(event.id, { note: next || undefined })
  }

  return (
    <li className="hour-event">
      <div className="hour-event__head">
        <input
          className="hour-event__time"
          type="time"
          value={hhmm(new Date(event.createdAt))}
          onChange={(ev) => changeTime(ev.target.value)}
          disabled={disabled}
          aria-label="Время отметки"
        />
        <button
          type="button"
          className="hour-event__del"
          onClick={() => onRemove(event.id)}
          disabled={disabled}
          aria-label="Удалить отметку"
        >
          ×
        </button>
      </div>
      <input
        className="hour-event__note"
        type="text"
        placeholder="Комментарий…"
        value={note}
        onChange={(ev) => setNote(ev.target.value)}
        onBlur={commitNote}
        disabled={disabled}
      />
    </li>
  )
}
