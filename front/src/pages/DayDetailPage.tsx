import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Screen, Topbar, Menu, Button, DayEditor } from '../components'
import { buildDayByKey } from '../data/history'
import { longDate, hhmm, pad2 } from '../data/time'
import { useEvents } from '../hooks/useEvents'
import './DayDetailPage.css'

// Детальная страница дня: 24 часа как кружки-циферблаты.
//   marked (красный) — действие совершено, час отмечен крестиком;
//   past   (зелёный) — время прошло, но отметки не было (застывшее «13:00»);
//   future (серый)   — час ещё впереди.
// Пока только просмотр; правка — через DayEditor (кнопка «Редактировать»).
export default function DayDetailPage() {
  const { dayKey = '' } = useParams()
  const navigate = useNavigate()
  const { lastEvent, events, addHour, remove, update } = useEvents()

  const day = useMemo(() => buildDayByKey(dayKey, events), [dayKey, events])
  const lastDate = lastEvent ? new Date(lastEvent.createdAt) : null

  const [edit, setEdit] = useState(false)
  const [menu, setMenu] = useState(false)

  return (
    <Screen className="day-detail">
      <Topbar lastDate={lastDate} onBack={() => navigate('/history')} onMenu={() => setMenu(true)} />

      {!day ? (
        <p className="day-detail__empty">День не найден.</p>
      ) : (
        <>
          <section className="level">
            <h1>{longDate(day.date)}</h1>
            <p>
              Отметок за день: <b>{day.counts.filter(Boolean).length}</b>
            </p>
          </section>

          <div className="hours-grid">
            {day.hours.map((state, h) => {
              // Комментарии этого часа («ЧЧ:ММ — текст») — для тултипа при наведении.
              const notes = day.eventsByHour[h].filter((e) => e.note)
              return (
                <div
                  key={h}
                  className={`hour-cell hour-cell--${state}${notes.length ? ' has-notes' : ''}`}
                >
                  {state === 'marked' ? (
                    <span className="hour-cell__mark crossmark" aria-hidden>
                      {day.counts[h] > 1 && (
                        <span className="hour-cell__count count-badge">{day.counts[h]}</span>
                      )}
                    </span>
                  ) : (
                    <span className="hour-cell__time">{pad2(h)}:00</span>
                  )}
                  {notes.length > 0 && (
                    <span className="hour-cell__tip" role="tooltip">
                      {notes.map((e) => (
                        <span key={e.id}>
                          {hhmm(new Date(e.createdAt))} — {e.note}
                        </span>
                      ))}
                    </span>
                  )}
                </div>
              )
            })}
          </div>

          <div className="day-detail__actions">
            <Button variant="ghost" onClick={() => setEdit(true)}>
              Редактировать день
            </Button>
          </div>

          <DayEditor
            open={edit}
            day={day}
            onAdd={(h) => addHour(day.date, h)}
            onRemove={remove}
            onUpdate={update}
            onClose={() => setEdit(false)}
          />
        </>
      )}

      <Menu open={menu} onClose={() => setMenu(false)} />
    </Screen>
  )
}
