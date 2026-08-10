// Генератор иконок GenHabit из знака J3 (сфера отпускает кружки над волной).
// Рендерит web/PWA/iOS PNG в public/ и Android adaptive/legacy mipmap.
// Запуск: node scripts/gen-icons.mjs  (нужен devDep sharp)
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'

const ACCENT = '#9b78d9'

// Знак белым (для тёмного лавандового фона). Геометрия — из wave-calm.svg.
const markWhite = (sw) => `
  <circle cx="9.5" cy="12.4" r="5.3"/>
  <circle cx="15.2" cy="7.4" r="1.7" fill="#fff" stroke="none"/>
  <circle cx="18.6" cy="4.4" r="1.1" fill="#fff" stroke="none"/>
  <circle cx="20.9" cy="2.2" r="0.65" fill="#fff" stroke="none"/>
  <path d="M2 19 Q4 18.4 6 19 T10 19 T14 19 T18 19 T22 19"/>`

// Квадрат «под обрез» — залитый акцент + белый знак (PWA/iOS/legacy Android).
const svgSquare = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 96 96">
  <rect width="96" height="96" fill="${ACCENT}"/>
  <g transform="translate(24,24) scale(2)" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${markWhite()}</g>
</svg>`

// Круглая версия — для ic_launcher_round.
const svgRound = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 96 96">
  <circle cx="48" cy="48" r="48" fill="${ACCENT}"/>
  <g transform="translate(24,24) scale(2)" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${markWhite()}</g>
</svg>`

// Скруглённый бейдж — favicon вкладки (PNG-фолбэк к SVG).
const svgFavicon = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 96 96">
  <rect width="96" height="96" rx="22" fill="${ACCENT}"/>
  <g transform="translate(24,24) scale(2)" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${markWhite()}</g>
</svg>`

// Android adaptive foreground: прозрачный холст 108, знак в безопасной зоне (центр 72).
const svgForeground = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 108 108">
  <g transform="translate(12.7,22.5) scale(3.2)" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${markWhite()}</g>
</svg>`

async function render(svg, out) {
  await mkdir(dirname(out), { recursive: true })
  await sharp(Buffer.from(svg)).png().toFile(out)
  console.log('✓', out)
}

const RES = 'android/app/src/main/res'
// Плотности Android: [папка, легаси-иконка px, foreground px]
const DENS = [
  ['mdpi', 48, 108],
  ['hdpi', 72, 162],
  ['xhdpi', 96, 216],
  ['xxhdpi', 144, 324],
  ['xxxhdpi', 192, 432],
]

// Web / PWA / iOS
await render(svgSquare(180), 'public/apple-touch-icon.png')
await render(svgSquare(192), 'public/pwa-192.png')
await render(svgSquare(512), 'public/pwa-512.png')
await render(svgFavicon(32), 'public/favicon-32.png')
await render(svgFavicon(16), 'public/favicon-16.png')

// Android mipmap
for (const [d, legacy, fg] of DENS) {
  await render(svgSquare(legacy), `${RES}/mipmap-${d}/ic_launcher.png`)
  await render(svgRound(legacy), `${RES}/mipmap-${d}/ic_launcher_round.png`)
  await render(svgForeground(fg), `${RES}/mipmap-${d}/ic_launcher_foreground.png`)
}

console.log('done')
