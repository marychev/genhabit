import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Screen, Topbar, Menu, HintModal } from '../components'
import { LEVELS, LEVEL_COUNT } from '../data/levels'
import { getLevelIndex, setLevelIndex, levelStatus, getReachableIndex } from '../data/progress'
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
  const status = useMemo(() => levelStatus(events, current), [events, current])
  const ready = status.passed

  // Перескок: до какого уровня правило УЖЕ выполнено (курил меньше лимита).
  // canJump — есть куда перескочить выше текущего.
  const target = useMemo(() => getReachableIndex(events), [events, index])
  const canJump = target > index
  const jumpTarget = LEVELS[target]

  // Приглашение показываем, пока пользователь его не закрыл на этом уровне.
  const [dismissed, setDismissed] = useState(false)

  // Переход/перескок на уровень t: уровни ниже t автоматически станут «пройден».
  const jumpTo = (t: number) => {
    setIndex(setLevelIndex(t))
    setDismissed(false)
  }

  const state = (lvl: number) =>
    lvl < index ? 'done' : lvl === index ? 'current' : lvl <= target ? 'reachable' : 'locked'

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
                    onClick={() => jumpTo(index + 1)}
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

                {st === 'reachable' && (
                  <button
                    type="button"
                    className="lvl-card__go lvl-card__go--jump"
                    onClick={() => jumpTo(lvl.level)}
                    title="Правило этого уровня уже выполнено — перескочить сюда"
                  >
                    Перескочить сюда →
                  </button>
                )}
              </div>
              <div className="lvl-card__state">
                {st === 'done' && '✓ пройден'}
                {st === 'current' && 'сейчас'}
                {st === 'reachable' && '↑ доступен'}
                {st === 'locked' && '🔒'}
              </div>
            </div>
          )
        })}
      </section>

      <p className="lvl-foot">Уровень пройден за нужное число чистых дней подряд (у каждого своё). Чистый день — когда не превышен дневной лимит отметок. Один сорванный день можно исправить — второй обнулит серию.</p>

      <Menu open={menu} onClose={() => setMenu(false)} />

      <HintModal
        open={(ready || canJump) && !dismissed}
        onClose={() => setDismissed(true)}
        title={canJump ? 'Можно перескочить вперёд!' : 'Готово к переходу!'}
        text={
          canJump
            ? `Вы держались заметно ниже лимита — правило «${jumpTarget.title}» уже выполнено. Можно перескочить сразу туда: пропущенные уровни отметятся пройденными.`
            : `Вы держите промежуток уровня уже ${days(current.holdDays)}. Готовы поднять планку и перейти на «${LEVELS[index + 1].title}»?`
        }
        actionLabel={canJump ? `Перескочить на «${jumpTarget.title}»` : 'Перейти'}
        onAction={() => jumpTo(canJump ? target : index + 1)}
      />
    </Screen>
  )
}
