import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen, Topbar, LevelHeader, ClockButton, Menu, HintModal } from '../components'
import { buildWeeksFromToday } from '../data/history'
import { CURRENT_LEVEL } from '../data/levels'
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
  const [menu, setMenu] = useState(false)

  return (
    <Screen className="history">
      <Topbar lastAt={lastAt} onMenu={() => setMenu(true)} />
      <LevelHeader level={CURRENT_LEVEL.level} note={CURRENT_LEVEL.note} />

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

      <Menu open={menu} onClose={() => setMenu(false)} />

      <ClockButton to="/app" fixed />

      <HintModal
        open={hint}
        onClose={finishHint}
        title="Как это работает"
        text={
          'Тут ты сможешь видеть и контролировать свой процесс. Пока он чистый. ' +
          'Мы начнём с 0-го уровня: всю неделю, когда будешь курить, просто нажимай кнопку "Действие: Курить" — ' +
          'это зафиксирует свершение привычки. Подробнее в статье "Философии проекта".'
        }
        actionLabel="Далее"
        onAction={() => {
          finishHint()
          navigate('/app')
        }}
      />
    </Screen>
  )
}
