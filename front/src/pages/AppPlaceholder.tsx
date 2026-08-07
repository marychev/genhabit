import { Screen, Button } from '../components'
import { useEvents } from '../hooks/useEvents'

// Минимальный офлайн-трекер: кнопка-«крестик» пишет в localStorage,
// счётчик и время последней отметки переживают перезагрузку.
// Полноценный главный экран (уровень, таймер, карточки) — следующий шаг.
export default function AppPlaceholder() {
  const { events, add } = useEvents()
  const last = events.length ? new Date(events[events.length - 1].createdAt) : null

  return (
    <Screen style={{ justifyContent: 'center', textAlign: 'center', gap: 24 }}>
      <div>
        <div style={{ fontSize: 56, fontWeight: 600, lineHeight: 1 }}>{events.length}</div>
        <div style={{ color: 'var(--ink-soft)', marginTop: 6 }}>отметок всего</div>
      </div>

      <p style={{ margin: 0, color: 'var(--ink-soft)' }}>
        {last ? `Последняя: ${last.toLocaleString('ru-RU')}` : 'Пока нет отметок'}
      </p>

      <div style={{ maxWidth: 280, margin: '0 auto', width: '100%' }}>
        <Button size="lg" onClick={() => void add()}>
          Отметить
        </Button>
      </div>
    </Screen>
  )
}
