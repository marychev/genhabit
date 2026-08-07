// Флаг «онбординг пройден» — как и события, храним в localStorage.
// Чтение/запись обёрнуты в try/catch: недоступное хранилище (приватный режим,
// отключённые куки) не должно ронять экран — по образцу eventsRepo.
const ONBOARDED_KEY = 'genhabit.onboarded'

export function isOnboarded(): boolean {
  try {
    return localStorage.getItem(ONBOARDED_KEY) === '1'
  } catch {
    return false
  }
}

export function markOnboarded(): void {
  try {
    localStorage.setItem(ONBOARDED_KEY, '1')
  } catch {
    // хранилище недоступно — переживём, подсказка просто покажется снова
  }
}
