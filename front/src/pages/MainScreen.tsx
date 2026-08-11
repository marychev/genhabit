import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Screen, Topbar, LevelHeader, ClockButton, Menu, Modal, Material, Button, HintModal } from '../components'
import { useEvents } from '../hooks/useEvents'
import { useNow } from '../hooks/useNow'
import { useCooldown } from '../hooks/useCooldown'
import { getCurrentLevel, levelStatus } from '../data/progress'
import { isOnboarded, markOnboarded } from '../data/onboarding'
import { hhmm } from '../data/time'
import { formatElapsed } from '../data/duration'
import './MainScreen.css'

// Главный экран действия: отметить «крестик», увидеть сколько прошло,
// открыть материал «вместо сигареты». Собран из общих компонентов.
const REDIRECT_DELAY_MS = 2000 // пауза после отметки перед переходом в историю

export default function MainScreen() {
  const { add, lastEvent, events } = useEvents()
  const now = useNow()
  const navigate = useNavigate()

  // Кулдаун кнопки = половина промежутка текущего уровня (см. data/levels).
  const level = getCurrentLevel()
  const lastDate = lastEvent ? new Date(lastEvent.createdAt) : null
  const { locked, elapsedMs, durationMs } = useCooldown(lastDate ? lastDate.getTime() : null, level.cooldownMs)
  const status = levelStatus(events, level)
  const readyToAdvance = status.passed

  // Отметка действия: фиксируем крестик, показываем «Прошло 0 минут» и через
  // паузу уходим в историю — там час события помечается красным крестиком.
  const markAndGo = async () => {
    if (locked) return
    await add()
    setTimeout(() => navigate('/history'), REDIRECT_DELAY_MS)
  }
  const [material, setMaterial] = useState(false)
  const closeMaterial = () => setMaterial(false)
  // Подсказка-онбординг выпадает при первом запуске главного экрана.
  const [hint, setHint] = useState(() => !isOnboarded('main'))
  const closeHint = () => {
    markOnboarded('main')
    setHint(false)
  }
  const [menu, setMenu] = useState(false)

  const lastAt = lastDate ? hhmm(lastDate) : '—'
  const nowAt = hhmm(now)
  const elapsed = lastDate ? formatElapsed(now.getTime() - lastDate.getTime()) : '—'

  return (
    <Screen className="main">
      <Topbar lastDate={lastDate} onMenu={() => setMenu(true)} />
      <LevelHeader level={level.level} note={level.note} />

      {/* Напоминалка: условия уровня выполнены — можно перейти дальше. */}
      {readyToAdvance && (
        <Link className="advance-hint" to="/levels">
          Вы готовы перейти на следующий уровень →
        </Link>
      )}

      {/* Предупреждение: один день уже сорван, остался единственный шанс. */}
      {!readyToAdvance && status.chanceSpent && (
        <Link className="advance-warn" to="/levels">
          Сорванный день — остался 1 шанс, держитесь дальше
        </Link>
      )}

      <section className="clock-wrap">
        <ClockButton onClick={() => void markAndGo()} locked={locked} elapsedMs={elapsedMs} durationMs={durationMs} />
      </section>

      <section className="elapsed">
        <div className="label">
          Прошло <b>{elapsed}</b>
        </div>
        <div className="track">
          <span className="from">{lastAt}</span>
          <span className="line" />
          <span className="now">{nowAt}</span>
        </div>
      </section>

      {/* <section className="cards">
        <div className="cards-inner">
          <div className="card-list">
            {Array.from({ length: CARDS }).map((_, i) => (
              <button key={i} type="button" className="card-link" onClick={() => setMaterial(true)}>
                Ссылка, рекомендация, реклама
              </button>
            ))}
          </div>
          <div className="more">Дальше …</div>
        </div>
      </section> */}

      {/* Ссылка-онбординг — только в dev и только пока онбординг не пройден
          (как в проде: подсказка живёт до первого закрытия). */}
      {import.meta.env.DEV && !isOnboarded('main') && (
        <button type="button" className="dev-hint-link" onClick={() => setHint(true)}>
          показать подсказку-онбординг
        </button>
      )}

      <Menu open={menu} onClose={() => setMenu(false)} />

      <HintModal
        open={hint}
        onClose={closeHint}
        title="Как это работает"
        text={
          'Всё, что вам нужно сделать, это нажать кнопку и пойти покурить. Но ещё лучше — передумать! ' +
          'Если вы вдруг передумаете, не нажимайте кнопку — не записывайте это время. ' +
          'Кнопка будет заблокирована на некоторое время после нажатия, но если вам действительно нужно зафиксировать действие, вы можете сделать это в «Редакторе дня». '
        }
      />

      <Modal
        open={material}
        onClose={closeMaterial}
        title="Материал"
        footer={<Button onClick={closeMaterial}>Перейти по ссылке</Button>}
      >
        <Material
          title="Заголовок ссылки, рекомендации или рекламы"
          meta="Партнёрский материал · 3 мин чтения"
          lead="Короткое вступление — зачем это здесь и чем поможет в момент желания закурить."
          body={[
            'Основной текст материала. Здесь будет содержимое рекомендации, полезной ссылки или рекламного блока — то, что показывается вместо сигареты.',
            'Второй абзац с деталями. Плейсхолдер под реальный контент, который подставим из бэкенда.',
          ]}
        />
      </Modal>
    </Screen>
  )
}
