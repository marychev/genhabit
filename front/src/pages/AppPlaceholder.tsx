import { Screen, Button } from '../components'

// Временная заглушка главного экрана. Следующий шаг — портировать
// temp/verska/index.html (уровень, таймер, карточки).
export default function AppPlaceholder() {
  return (
    <Screen style={{ justifyContent: 'center', textAlign: 'center', gap: 16 }}>
      <h1 style={{ margin: 0, fontSize: 22 }}>Главный экран — скоро</h1>
      <p style={{ margin: 0, color: 'var(--ink-soft)' }}>
        Здесь будет уровень, таймер и карточки.
      </p>
      <div style={{ maxWidth: 240, margin: '8px auto 0', width: '100%' }}>
        <Button to="/" variant="ghost">
          На приветственный экран
        </Button>
      </div>
    </Screen>
  )
}
