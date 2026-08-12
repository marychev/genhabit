// Файловый ввод/вывод бэкапа — веб-механику скачивания/выбора файла держим
// здесь, а не в странице (по образцу platform/app.ts: нативное-vs-веб).
// В вебе работает `<a download>` / `<input type=file>`. В WebView Capacitor
// (Android) они молча ничего не делают, поэтому на нативной платформе идём
// через @capacitor/filesystem + @capacitor/share (см. ниже).
import { Capacitor, registerPlugin } from '@capacitor/core'

// Плагины регистрируем через мост Capacitor без прямого импорта пакетов, чтобы
// веб-сборка/dev не тянули их из node_modules (как App в platform/app.ts).
// Нативная часть подключается через `npx cap sync` (пакеты есть в package.json).
type Encoding = 'utf8'
interface FilesystemPlugin {
  writeFile(o: { path: string; data: string; directory: string; encoding: Encoding }): Promise<{ uri: string }>
  getUri(o: { path: string; directory: string }): Promise<{ uri: string }>
  readFile(o: { path: string; directory: string; encoding: Encoding }): Promise<{ data: string }>
}
interface SharePlugin {
  share(o: { title?: string; url?: string; dialogTitle?: string }): Promise<unknown>
}
const Filesystem = registerPlugin<FilesystemPlugin>('Filesystem')
const Share = registerPlugin<SharePlugin>('Share')

// Directory.Cache — временная папка приложения (не требует разрешений на запись).
// Файл живёт до очистки кэша; для отдачи в «Поделиться»/сохранения этого хватает.
const CACHE = 'CACHE'

// Скачать текст файлом с заданным именем.
// Веб: blob + `<a download>`. Нативно: пишем во временный файл и открываем
// системный лист «Поделиться» — оттуда пользователь сохраняет в «Файлы»,
// отправляет в мессенджер и т.п.
export async function downloadFile(filename: string, text: string, type = 'application/json'): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    await Filesystem.writeFile({ path: filename, data: text, directory: CACHE, encoding: 'utf8' })
    const { uri } = await Filesystem.getUri({ path: filename, directory: CACHE })
    await Share.share({ title: filename, url: uri, dialogTitle: 'Сохранить бэкап' })
    return
  }
  const blob = new Blob([text], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

// Открыть файл-пикер и вернуть текст выбранного файла (null — если отменено).
// В WebView Capacitor скрытый `<input type=file>` ненадёжен, поэтому нативно
// используем тот же путь, но через реальный элемент, добавленный в DOM (Android
// открывает системный выбор файлов при клике по видимому/присоединённому input).
export function pickTextFile(accept = 'application/json,.json'): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = accept
    // На Android скрытый (не в DOM) input может не открывать пикер — добавляем
    // его за экран и убираем после выбора/отмены.
    input.style.position = 'fixed'
    input.style.left = '-9999px'
    document.body.appendChild(input)
    const cleanup = () => input.remove()
    input.onchange = () => {
      const file = input.files?.[0]
      if (!file) {
        cleanup()
        return resolve(null)
      }
      file.text().then(
        (t) => {
          cleanup()
          resolve(t)
        },
        () => {
          cleanup()
          resolve(null)
        },
      )
    }
    input.click()
  })
}
