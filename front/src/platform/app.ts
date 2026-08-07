import { Capacitor, registerPlugin } from '@capacitor/core'

// Нативный плагин App (@capacitor/app) регистрируем через мост Capacitor —
// без прямого импорта пакета, чтобы веб-сборка/dev не требовали его в node_modules.
// На Android нативная часть подтягивается через `npx cap sync` (пакет есть в package.json).
interface AppPlugin {
  exitApp(): Promise<void>
}
const App = registerPlugin<AppPlugin>('App')

// Закрыть приложение. На Android (Capacitor) — реальный выход через App.exitApp().
// В вебе окно можно закрыть только если оно открыто скриптом — это «best effort».
export async function exitApp(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    await App.exitApp()
    return
  }
  window.close()
}
