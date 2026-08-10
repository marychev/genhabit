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
  const { lastEvent, events, toggleHour } = useEvents()

  const day = useMemo(() => buildDayByKey(dayKey, events), [dayKey, events])
  const lastAt = lastEvent ? hhmm(new Date(lastEvent.createdAt)) : '—'

  const [edit, setEdit] = useState(false)
  const [menu, setMenu] = useState(false)

  const markedCount = day ? day.hours.filter((s) => s === 'marked').length : 0

  return (
    <Screen className="day-detail">
      <Topbar lastAt={lastAt} onBack={() => navigate('/history')} onMenu={() => setMenu(true)} />

      {!day ? (
        <p className="day-detail__empty">День не найден.</p>
      ) : (
        <>
          <section className="level">
            <h1>{longDate(day.date)}</h1>
            <p>
              Отметок за день: <b>{markedCount}</b>
            </p>
          </section>

          <div className="hours-grid">
            {day.hours.map((state, h) => (
              <div key={h} className={`hour-cell hour-cell--${state}`}>
                {state === 'marked' ? (
                  <span className="hour-cell__mark crossmark" aria-hidden />
                ) : (
                  <span className="hour-cell__time">{pad2(h)}:00</span>
                )}
              </div>
            ))}
          </div>

          <div className="day-detail__actions">
            <Button variant="ghost" onClick={() => setEdit(true)}>
              Редактировать день
            </Button>
          </div>

          <DayEditor
            open={edit}
            day={day}
            onToggle={(h) => toggleHour(day.date, h)}
            onClose={() => setEdit(false)}
          />
        </>
      )}

      <Menu open={menu} onClose={() => setMenu(false)} />
    </Screen>
  )
}
