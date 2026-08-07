import { useMemo } from 'react'
import { Screen, ClockButton } from '../components'
import { buildWeeksFromToday } from '../data/history'
import { hhmm, pad2 } from '../data/time'
import { useEvents } from '../hooks/useEvents'
import './HistoryPage.css'

const HOUR_LEGEND = [0, 6, 12, 18, 23]

export default function HistoryPage() {
  // Пустое состояние: недели от сегодня; прошедшие часы уже зелёные.
  const weeks = useMemo(() => buildWeeksFromToday(), [])
  const { lastEvent } = useEvents()
  const lastAt = lastEvent ? hhmm(new Date(lastEvent.createdAt)) : '—'

  return (
    <Screen className="history">
      <header className="topbar">
        <div className="last-time">
          Прошлый раз в: <b>{lastAt}</b>
        </div>
        <button className="icon-btn hamburger" type="button" aria-label="Меню">
          <span />
          <span />
          <span />
        </button>
      </header>

      <section className="level">
        <h1>Уровень 0</h1>
        <p>Просто отмечай каждый раз</p>
      </section>

      <div className="list-head">
        <div className="date-col">Дата</div>
        <div className="hours-col">
          {HOUR_LEGEND.map((h) => (
            <span key={h}>{h}</span>
          ))}
        </div>
      </div>

      <div className="days">
        {weeks.map((week) => (
          <section className="week" key={week.index}>
            <div className="week-head">
              <span className="wk">Неделя {week.index}</span>
              <span className="range">{week.rangeLabel}</span>
            </div>

            {week.days.map((day) => (
              <div className="day" key={day.key}>
                <div className={`date${day.isToday ? ' today' : ''}`}>{day.label}</div>
                <div className="track">
                  {day.hours.map((state, h) => (
                    <span
                      key={h}
                      className={`hour${state === 'past' ? ' past' : ''}`}
                      title={`${pad2(h)}:00`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </section>
        ))}
      </div>

      <ClockButton to="/app" />
    </Screen>
  )
}
