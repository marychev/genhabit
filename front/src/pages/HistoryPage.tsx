import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen, Topbar, LevelHeader, ClockButton, Menu, HintModal } from '../components'
import { buildHistory } from '../data/history'
import { getCurrentLevel, getOriginStart } from '../data/progress'
import { pad2 } from '../data/time'
import { isOnboarded, markOnboarded } from '../data/onboarding'
import { useEvents } from '../hooks/useEvents'
import './HistoryPage.css'

const HOUR_LEGEND = [0, 6, 12, 18, 23]

export default function HistoryPage() {
  // Недели от первой активности; прошедшие часы зелёные, часы с крестиком — отмечены.
  const { lastEvent, events } = useEvents()
  const level = getCurrentLevel()
  // Провальные дни красим по правилу текущего уровня (промежуток + лимит).
  const weeks = useMemo(
    () => buildHistory(events, new Date(), level, getOriginStart(events)),
    [events, level],
  )
  const lastDate = lastEvent ? new Date(lastEvent.createdAt) : null
  const navigate = useNavigate()

  // Подсказка-онбординг выпадает при первом заходе на историю.
  // После закрытия проект считаем «активированным» (флаг в localStorage).
  const [hint, setHint] = useState(() => !isOnboarded('history'))
  const finishHint = () => {
    markOnboarded('history')
    setHint(false)
  }
  const [menu, setMenu] = useState(false)

  return (
    <Screen className="history">
      <Topbar lastDate={lastDate} onMenu={() => setMenu(true)} />
      <LevelHeader level={level.level} note={level.note} />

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
              <button
                type="button"
                className={`day${day.violated ? ' day--violated' : ''}`}
                key={day.key}
                onClick={() => navigate(`/history/${day.key}`)}
              >
                <div className={`date${day.isToday ? ' today' : ''}`}>{day.label}</div>
                <div className="track">
                  {day.hours.map((state, h) => {
                    // Крестик подчёркиваем, если у любой отметки часа есть комментарий.
                    const noted = state === 'marked' && day.eventsByHour[h].some((e) => e.note)
                    return (
                      <span
                        key={h}
                        className={`hour hour--${state}${state === 'marked' ? ' crossmark' : ''}${noted ? ' hour--noted' : ''}`}
                        title={`${pad2(h)}:00${day.counts[h] > 1 ? ` — ${day.counts[h]}` : ''}`}
                      >
                        {noted && <span className="hour__underline" aria-hidden />}
                        {state === 'marked' && day.counts[h] > 1 && (
                          <span className="hour__count count-badge">{day.counts[h]}</span>
                        )}
                      </span>
                    )
                  })}
                </div>
              </button>
            ))}
          </section>
        ))}
      </div>

      {/* Ссылка-онбординг — только в dev и только пока онбординг не пройден
          (как в проде: подсказка живёт до первого закрытия). */}
      {import.meta.env.DEV && !isOnboarded('history') && (
        <button type="button" className="dev-hint-link" onClick={() => setHint(true)}>
          показать подсказку-онбординг
        </button>
      )}

      <Menu open={menu} onClose={() => setMenu(false)} />

      <ClockButton to="/app" fixed />

      <HintModal
        open={hint}
        onClose={finishHint}
        title="Как это работает"
        text={
          'Здесь вы можете отслеживать и контролировать свой процесс. ' + 
          'Постепенно мы будем стараться увеличивать интервалы между действиями. ' +
          'И со временем мы даже поможем вам полностью избавиться от вредной привычки. '+
          'Подробнее см. статью «Философия проекта».'
        }
      />
    </Screen>
  )
}
