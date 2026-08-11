import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen, Topbar, Menu } from '../components'
import { hhmm, dateKey } from '../data/time'
import { eventsRepo } from '../data/events'
import { resetOnboarding } from '../data/onboarding'
import { getCurrentLevel, getLevelIndex, setLevelIndex, resetLevel } from '../data/progress'
import { buildBackup, parseBackup } from '../data/backup'
import { downloadFile, pickTextFile } from '../platform/backup'
import { useEvents } from '../hooks/useEvents'
import './SettingsPage.css'

// Настройки (/settings). Пока заготовка: текущий уровень + операции с данными
// (экспорт/импорт бэкапа, сброс). Остальные поля — промежуток, лимит,
// уведомления — добавим позже, когда за ними появится логика.
export default function SettingsPage() {
  const navigate = useNavigate()
  const { lastEvent } = useEvents()
  const lastAt = lastEvent ? hhmm(new Date(lastEvent.createdAt)) : '—'
  const [menu, setMenu] = useState(false)
  const level = getCurrentLevel()

  // Экспорт: собираем бэкап (история + уровень) и отдаём файлом на скачивание.
  const exportData = async () => {
    const events = await eventsRepo.list()
    const backup = buildBackup(events, getLevelIndex(), new Date().toISOString())
    downloadFile(`genhabit-backup-${dateKey(new Date())}.json`, JSON.stringify(backup, null, 2))
  }

  // Импорт: читаем файл, валидируем, с подтверждением ЗАМЕНЯЕМ текущие данные.
  const importData = async () => {
    const text = await pickTextFile()
    if (text == null) return

    let parsed
    try {
      parsed = parseBackup(text)
    } catch (err) {
      window.alert(`Не удалось импортировать: ${(err as Error).message}`)
      return
    }
    if (!window.confirm(`Импортировать ${parsed.events.length} отметок? Текущая история будет заменена.`)) return

    await eventsRepo.replaceAll(parsed.events)
    if (parsed.level != null) setLevelIndex(parsed.level)
    navigate('/')
  }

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
        <button type="button" className="set-row set-row--button" onClick={() => void exportData()}>
          <div className="set-row__main">
            <div className="set-row__title">Экспорт истории</div>
            <div className="set-row__sub">Сохранить бэкап в файл</div>
          </div>
        </button>
        <button type="button" className="set-row set-row--button" onClick={() => void importData()}>
          <div className="set-row__main">
            <div className="set-row__title">Импорт истории</div>
            <div className="set-row__sub">Заменить данные из файла бэкапа</div>
          </div>
        </button>
        <button type="button" className="set-row set-row--button set-row--danger" onClick={() => void resetProgress()}>
          <div className="set-row__main">
            <div className="set-row__title">Сбросить прогресс</div>
            <div className="set-row__sub">Начать заново с нуля</div>
          </div>
        </button>
      </div>

      <div className="set-section-title">Поддержка</div>
      <div className="set-panel">
        <a className="set-row set-row--button" href="mailto:gencrud@gmail.com">
          <div className="set-row__main">
            <div className="set-row__title">Служба поддержки</div>
            <div className="set-row__sub">gencrud@gmail.com</div>
          </div>
        </a>
      </div>

      <p className="set-version">GenHabit · версия 0.1</p>

      <Menu open={menu} onClose={() => setMenu(false)} />
    </Screen>
  )
}
