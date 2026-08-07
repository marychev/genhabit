import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen, ClockButton, Modal, Button } from '../components'
import { buildWeeksFromToday } from '../data/history'
import { hhmm, pad2 } from '../data/time'
import { isOnboarded, markOnboarded } from '../data/onboarding'
import { useEvents } from '../hooks/useEvents'
import './HistoryPage.css'

const HOUR_LEGEND = [0, 6, 12, 18, 23]

export default function HistoryPage() {
  // Пустое состояние: недели от сегодня; прошедшие часы уже зелёные.
  const weeks = useMemo(() => buildWeeksFromToday(), [])
  const { lastEvent } = useEvents()
  const lastAt = lastEvent ? hhmm(new Date(lastEvent.createdAt)) : '—'
  const navigate = useNavigate()

  // Подсказка-онбординг выпадает при первом заходе на историю.
  // После закрытия проект считаем «активированным» (флаг в localStorage).
  const [hint, setHint] = useState(() => !isOnboarded())
  const finishHint = () => {
    markOnboarded()
    setHint(false)
  }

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

      {/* Временная напоминалка: модалка-подсказка живёт тут. Уберём позже. */}
      <button type="button" className="dev-hint-link" onClick={() => setHint(true)}>
        показать подсказку-онбординг
      </button>

      <ClockButton to="/app" />

      <Modal
        open={hint}
        onClose={finishHint}
        title="Как это работает"
        footer={
          <Button
            onClick={() => {
              finishHint()
              navigate('/app')
            }}
          >
            Далее
          </Button>
        }
      >
        <div className="hint">
          <p>Тут ты сможешь видеть и контролировать свой процесс. Пока он чистый.</p>
          <p>
            Мы начнём с <b>0-го уровня</b>: всю неделю, когда будешь курить, просто нажимай кнопку —
            это фиксирует свершение привычки.
          </p>
          <p>
            Можешь узнать подробнее об{' '}
            <span className="hint__link">Уровнях и Философии проекта</span>.
          </p>
        </div>
      </Modal>
    </Screen>
  )
}
