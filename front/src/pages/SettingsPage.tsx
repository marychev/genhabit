import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen, Topbar, Menu } from '../components'
import { hhmm } from '../data/time'
import { eventsRepo } from '../data/events'
import { resetOnboarding } from '../data/onboarding'
import { getCurrentLevel, resetLevel } from '../data/progress'
import { useEvents } from '../hooks/useEvents'
import './SettingsPage.css'

// Настройки (/settings). Пока заготовка: показываем только текущий уровень
// (управляется прогрессом). Остальные поля — промежуток, лимит, уведомления,
// данные — добавим позже, когда за ними появится логика.
export default function SettingsPage() {
  const navigate = useNavigate()
  const { lastEvent } = useEvents()
  const lastAt = lastEvent ? hhmm(new Date(lastEvent.createdAt)) : '—'
  const [menu, setMenu] = useState(false)
  const level = getCurrentLevel()

  // Сброс прогресса: удаляем все отметки, уровень и флаги онбординга, на старт.
  const resetProgress = async () => {
    if (!window.confirm('Сбросить прогресс? Все отметки будут удалены. Это действие необратимо.')) return
    await eventsRepo.clear()
    resetLevel()
    resetOnboarding()
    navigate('/')
  }

  return (
    <Screen className="settings">
      <Topbar lastAt={lastAt} onBack={() => navigate('/app')} onMenu={() => setMenu(true)} />

      <section className="level">
        <h1>Настройки</h1>
      </section>

      <div className="set-section-title">Режим отказа</div>
      <div className="set-panel">
        <div className="set-row">
          <div className="set-row__main">
            <div className="set-row__title">Уровень</div>
            <div className="set-row__sub">Управляется прогрессом</div>
          </div>
          <span className="set-row__value">{level.level}</span>
        </div>
        <div className="set-row">
          <div className="set-row__main">
            <div className="set-row__title">Текущая цель</div>
            <div className="set-row__sub">{level.note}</div>
          </div>
        </div>
      </div>

      <div className="set-section-title">Данные</div>
      <div className="set-panel">
        <button type="button" className="set-row set-row--danger" onClick={() => void resetProgress()}>
          <div className="set-row__main">
            <div className="set-row__title">Сбросить прогресс</div>
            <div className="set-row__sub">Начать заново с нуля</div>
          </div>
        </button>
      </div>

      <p className="set-version">GenHabit · версия 0.1</p>

      <Menu open={menu} onClose={() => setMenu(false)} />
    </Screen>
  )
}
