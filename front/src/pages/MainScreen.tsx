import { useState } from 'react'
import { Screen, Topbar, LevelHeader, Dial, Modal, Material, Button } from '../components'
import { useEvents } from '../hooks/useEvents'
import { useNow } from '../hooks/useNow'
import { hhmm } from '../data/time'
import { formatElapsed } from '../data/duration'
import './MainScreen.css'

// Главный экран действия: отметить «крестик», увидеть сколько прошло,
// открыть материал «вместо сигареты». Собран из общих компонентов.
const CARDS = 6 // временно: сколько карточек-заглушек показать

export default function MainScreen() {
  const { add, lastEvent } = useEvents()
  const now = useNow()
  const [material, setMaterial] = useState(false)
  const closeMaterial = () => setMaterial(false)

  const lastDate = lastEvent ? new Date(lastEvent.createdAt) : null
  const lastAt = lastDate ? hhmm(lastDate) : '—'
  const nowAt = hhmm(now)
  const elapsed = lastDate ? formatElapsed(now.getTime() - lastDate.getTime()) : '—'

  return (
    <Screen className="main">
      <Topbar lastAt={lastAt} />
      <LevelHeader level={1} note="Минимальный промежуток 1 час" />

      <section className="dial-wrap">
        <Dial
          time={nowAt}
          caption={
            <>
              Действие: <b>{lastAt}</b>
            </>
          }
          onClick={() => void add()}
          ariaLabel="Отметить действие"
        />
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

      <section className="cards">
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
      </section>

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
