import { useState } from 'react'
import { Screen, Button, Modal, Material } from '../components'
import { useEvents } from '../hooks/useEvents'

// Минимальный офлайн-трекер: кнопка-«крестик» пишет в localStorage,
// счётчик и время последней отметки переживают перезагрузку.
// Полноценный главный экран (уровень, таймер, карточки) — следующий шаг.
export default function AppPlaceholder() {
  const { events, add, lastEvent } = useEvents()
  const last = lastEvent ? new Date(lastEvent.createdAt) : null
  const [material, setMaterial] = useState(false) // демо переиспользуемой модалки
  const closeMaterial = () => setMaterial(false)

  return (
    <Screen style={{ justifyContent: 'center', textAlign: 'center', gap: 24 }}>
      <div>
        <div style={{ fontSize: 56, fontWeight: 600, lineHeight: 1 }}>{events.length}</div>
        <div style={{ color: 'var(--ink-soft)', marginTop: 6 }}>отметок всего</div>
      </div>

      <p style={{ margin: 0, color: 'var(--ink-soft)' }}>
        {last ? `Последняя: ${last.toLocaleString('ru-RU')}` : 'Пока нет отметок'}
      </p>

      <div style={{ maxWidth: 280, margin: '0 auto', width: '100%', display: 'grid', gap: 12 }}>
        <Button size="lg" onClick={() => void add()}>
          Отметить
        </Button>
        {/* Временный триггер: показать материал «вместо сигареты». */}
        <Button variant="ghost" onClick={() => setMaterial(true)}>
          Показать материал
        </Button>
      </div>

      <Modal
        open={material}
        onClose={closeMaterial}
        title="Материал"
        footer={<Button onClick={closeMaterial}>Перейти по ссылке</Button>}
      >
        <Material
          eyebrow="Рекомендация"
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
