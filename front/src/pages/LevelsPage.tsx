import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen, Topbar, Menu, HintModal } from '../components'
import { LEVELS, LEVEL_COUNT } from '../data/levels'
import { getLevelIndex, setLevelIndex, canAdvance, DAYS_TO_ADVANCE } from '../data/progress'
import { hhmm } from '../data/time'
import { useEvents } from '../hooks/useEvents'
import './LevelsPage.css'

// Уровни (/levels). Скроллящийся список всей программы: пройденные, текущий и
// закрытые. Переход на следующий уровень — ручной: кнопка «Перейти» на текущей
// карточке заблокирована, пока не выполнены условия уровня; когда условия
// выполнены — она разблокируется и всплывает приглашение перейти.
export default function LevelsPage() {
  const navigate = useNavigate()
  const { lastEvent, events } = useEvents()
  const lastAt = lastEvent ? hhmm(new Date(lastEvent.createdAt)) : '—'
  const [menu, setMenu] = useState(false)

  const [index, setIndex] = useState(getLevelIndex)
  const current = LEVELS[index]
  const isLast = index >= LEVEL_COUNT - 1
  const ready = canAdvance(events, current)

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
      <Topbar lastAt={lastAt} onBack={() => navigate('/app')} onMenu={() => setMenu(true)} />

      <section className="level">
        <h1>Уровни</h1>
        <p>На старте промежуток 1 час. Каждый следующий уровень увеличивает его на час, а минимальная пауза после отметки — половина промежутка. Чтобы перейти дальше, удержите промежуток 7 дней. Постепенно — до полного отказа.</p>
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
                  <div className="lvl-card__hint">Держите промежуток {DAYS_TO_ADVANCE} дней, чтобы открыть переход</div>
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

      <p className="lvl-foot">Точные пороги и правила перехода уточним позже.</p>

      <Menu open={menu} onClose={() => setMenu(false)} />

      <HintModal
        open={inviteOpen}
        onClose={() => setDismissed(true)}
        title="Готово к переходу!"
        text={`Вы держите промежуток уровня уже ${DAYS_TO_ADVANCE} дней. Готовы поднять планку и перейти на «${LEVELS[Math.min(index + 1, LEVEL_COUNT - 1)].title}»?`}
        actionLabel="Перейти"
        onAction={advance}
      />
    </Screen>
  )
}
