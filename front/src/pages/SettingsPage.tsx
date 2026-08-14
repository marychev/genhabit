import { useReducer, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen, Topbar, Menu } from '../components'
import { dateKey } from '../data/time'
import { eventsRepo } from '../data/events'
import { resetOnboarding } from '../data/onboarding'
import { getLevelProgress, getLevelIndex, setLevelIndex, resetLevel, addDayBefore } from '../data/progress'
import { days } from '../data/plural'
import { buildBackup, parseBackup } from '../data/backup'
import { downloadFile, pickTextFile } from '../platform/backup'
import { useEvents } from '../hooks/useEvents'
import './SettingsPage.css'

// Настройки (/settings). Пока заготовка: текущий уровень + операции с данными
// (экспорт/импорт бэкапа, сброс). Остальные поля — промежуток, лимит,
// уведомления — добавим позже, когда за ними появится логика.
export default function SettingsPage() {
  const navigate = useNavigate()
  const { lastEvent, events } = useEvents()
  const lastDate = lastEvent ? new Date(lastEvent.createdAt) : null
  const [menu, setMenu] = useState(false)
  // Якорь «дней До» живёт в localStorage, а не в событиях — после его сдвига дёргаем
  // перерисовку вручную, чтобы сводка прогресса пересобралась, не уходя со страницы.
  const [, refresh] = useReducer((n: number) => n + 1, 0)
  // Сводка прогресса по текущему уровню: можно ли перейти, серия, сколько осталось.
  const progress = getLevelProgress(events)
  const level = progress.level

  // Экспорт: собираем бэкап (история + уровень) и отдаём файлом на скачивание.
  // На Android это открывает системный лист «Поделиться»; отмену листа игнорируем,
  // остальные ошибки показываем, чтобы сбой не был молчаливым (как было раньше).
  const exportData = async () => {
    const events = await eventsRepo.list()
    const backup = buildBackup(events, getLevelIndex(), new Date().toISOString())
    try {
      await downloadFile(`genhabit-backup-${dateKey(new Date())}.json`, JSON.stringify(backup, null, 2))
    } catch (err) {
      const msg = (err as Error).message ?? ''
      if (/cancel/i.test(msg)) return // пользователь закрыл лист «Поделиться»
      window.alert(`Не удалось сохранить бэкап: ${msg || 'неизвестная ошибка'}`)
    }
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

  // Пустой день «До»: приложение установили позже, а стаж уже есть — добавляем
  // чистый день в начало отсчёта (пустой день впереди истории + серия +1 день).
  // Нужна неделя — жмём несколько раз.
  const handleAddDayBefore = () => {
    addDayBefore(events)
    refresh() // пересобрать сводку прогресса; история подхватит при заходе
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
      <Topbar lastDate={lastDate} onBack={() => navigate('/app')} onMenu={() => setMenu(true)} />

      <section className="level">
        <h1>Настройки</h1>
      </section>

      <div className="set-section-title">Режим отказа</div>
      <div className="set-panel">
        <div className="set-row">
          <div className="set-row__main">
            <div className="set-row__title">{level.title}</div>
            <div className="set-row__sub">{level.note}</div>
          </div>
          <span className="set-row__value">{progress.index}</span>
        </div>

        {progress.isLast ? (
          <div className="set-row">
            <div className="set-row__main">
              <div className="set-row__title">Прогресс</div>
              <div className="set-row__sub">Финальный уровень — «Свобода».</div>
            </div>
          </div>
        ) : (
          <div className="set-progress">
            <div className="set-progress__head">
              <span className="set-progress__title">Прогресс уровня</span>
              <span className="set-progress__count">
                {progress.cleanStreak} / {level.holdDays}
              </span>
            </div>
            <div className="set-progress__bar">
              <span
                className={`set-progress__fill${progress.canAdvance ? ' set-progress__fill--done' : ''}`}
                style={{ width: `${progress.percent}%` }}
              />
            </div>
            <div className="set-progress__label">
              {progress.canAdvance
                ? '✓ Условие выполнено — можно перейти на следующий уровень'
                : `Ещё ${days(progress.daysLeft)} чистых подряд`}
            </div>
            {progress.chanceSpent && !progress.canAdvance && (
              <div className="set-progress__warn">Один день сорван — остался последний шанс</div>
            )}
          </div>
        )}
      </div>

      <div className="set-section-title">Данные</div>
      <div className="set-panel">
        <button type="button" className="set-row set-row--button" onClick={handleAddDayBefore}>
          <div className="set-row__main">
            <div className="set-row__title">Добавить пустой день «До»</div>
            <div className="set-row__sub">Учесть дни, что держались до установки · +1 день за нажатие</div>
          </div>
        </button>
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

      <p className="set-version">GenHabit · версия 0.0.2</p>

      <Menu open={menu} onClose={() => setMenu(false)} />
    </Screen>
  )
}
