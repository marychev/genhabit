import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen, Topbar, Menu, HintModal } from '../components'
import { LEVELS, LEVEL_COUNT } from '../data/levels'
import { getLevelIndex, setLevelIndex, levelStatus } from '../data/progress'
import { days } from '../data/plural'
import { useEvents } from '../hooks/useEvents'
import './LevelsPage.css'

// Уровни (/levels). Скроллящийся список всей программы: пройденные, текущий и
// закрытые. Переход на следующий уровень — ручной: кнопка «Перейти» на текущей
// карточке заблокирована, пока не выполнены условия уровня; когда условия
// выполнены — она разблокируется и всплывает приглашение перейти.
export default function LevelsPage() {
  const navigate = useNavigate()
  const { lastEvent, events } = useEvents()
  const lastDate = lastEvent ? new Date(lastEvent.createdAt) : null
  const [menu, setMenu] = useState(false)

  const [index, setIndex] = useState(getLevelIndex)
  const current = LEVELS[index]
  const isLast = index >= LEVEL_COUNT - 1
  const status = levelStatus(events, current)
  const ready = status.passed

  // Приглашение показываем, пока пользователь его не закрыл на этом уровне.
  const [dismissed, setDismissed] = useState(false)
  const inviteOpen = ready && !dismissed

  const advance = () => {
    if (!ready || isLast) return
    setIndex(setLevelIndex(index + 1))
    setDismissed(false)
  }

  const state = (lvl: number) => (lvl < index ? 'done' : lvl === index ? 'current' : 'locked')

  return (
    <Screen className="levels">
      <Topbar lastDate={lastDate} onBack={() => navigate('/app')} onMenu={() => setMenu(true)} />

      <section className="level">
        <h1>Уровни</h1>
        <p>На старте промежуток 1 час. Каждый следующий уровень увеличивает его на час, а минимальная пауза после отметки — половина промежутка. Чтобы перейти дальше, удержите промежуток нужное число дней (у каждого уровня своё). Постепенно — до полного отказа.</p>
      </section>

      <section className="lvl-list">
        {LEVELS.map((lvl) => {
          const st = state(lvl.level)
          return (
            <div className={`lvl-card lvl-card--${st}`} key={lvl.level}>
              <div className="lvl-card__badge">{lvl.level}</div>
              <div className="lvl-card__body">
                <div className="lvl-card__title">{lvl.title}</div>
                <div className="lvl-card__note">{lvl.note}</div>

                {st === 'current' && !isLast && (
                  <button
                    type="button"
                    className="lvl-card__go"
                    onClick={advance}
                    disabled={!ready}
                    title={ready ? 'Перейти на следующий уровень' : 'Откроется, когда выполните условия уровня'}
                  >
                    {ready ? 'Перейти →' : 'Перейти'}
                  </button>
                )}
                {st === 'current' && !isLast && !ready && (
                  <div className={`lvl-card__hint${status.chanceSpent ? ' lvl-card__hint--warn' : ''}`}>
                    Чистых дней подряд: {status.cleanStreak}/{current.holdDays}
                    {status.chanceSpent && ' · сорванный день, остался 1 шанс'}
                  </div>
                )}
              </div>
              <div className="lvl-card__state">
                {st === 'done' && '✓ пройден'}
                {st === 'current' && 'сейчас'}
                {st === 'locked' && '🔒'}
              </div>
            </div>
          )
        })}
      </section>

      <p className="lvl-foot">Уровень пройден за нужное число чистых дней подряд (у каждого своё). Чистый день — когда не превышен дневной лимит отметок. Один сорванный день можно исправить — второй обнулит серию.</p>

      <Menu open={menu} onClose={() => setMenu(false)} />

      <HintModal
        open={inviteOpen}
        onClose={() => setDismissed(true)}
        title="Готово к переходу!"
        text={`Вы держите промежуток уровня уже ${days(current.holdDays)}. Готовы поднять планку и перейти на «${LEVELS[Math.min(index + 1, LEVEL_COUNT - 1)].title}»?`}
        actionLabel="Перейти"
        onAction={advance}
      />
    </Screen>
  )
}
