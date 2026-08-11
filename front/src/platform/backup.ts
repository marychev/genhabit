// Файловый ввод/вывод бэкапа — веб-механику скачивания/выбора файла держим
// здесь, а не в странице (по образцу platform/app.ts: нативное-vs-веб).
// TODO(native): на Capacitor (Android) `<a download>` / File ненадёжны —
// подключить @capacitor/filesystem + @capacitor/share (см. задачник P2).

// Скачать текст файлом с заданным именем.
export function downloadFile(filename: string, text: string, type = 'application/json'): void {
  const blob = new Blob([text], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

// Открыть файл-пикер и вернуть текст выбранного файла (null — если отменено).
export function pickTextFile(accept = 'application/json,.json'): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = accept
    input.onchange = () => {
      const file = input.files?.[0]
      if (!file) return resolve(null)
      file.text().then(resolve, () => resolve(null))
    }
    input.click()
  })
}
