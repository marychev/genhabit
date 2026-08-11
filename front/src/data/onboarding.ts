// Флаги «онбординг пройден» — по шагам, храним в localStorage.
// Разные экраны показывают свою подсказку один раз и запоминают это отдельно.
// Чтение/запись обёрнуты в try/catch: недоступное хранилище (приватный режим,
// отключённые куки) не должно ронять экран — по образцу eventsRepo.
export type OnboardingStep = 'main' | 'history'

const keyFor = (step: OnboardingStep) => `genhabit.onboarded.${step}`

export function isOnboarded(step: OnboardingStep): boolean {
  try {
    return localStorage.getItem(keyFor(step)) === '1'
  } catch {
    return false
  }
}

export function markOnboarded(step: OnboardingStep): void {
  try {
    localStorage.setItem(keyFor(step), '1')
  } catch {
    // хранилище недоступно — переживём, подсказка просто покажется снова
  }
}

// Сбросить все флаги онбординга — подсказки покажутся заново (сброс прогресса).
const ALL_STEPS: OnboardingStep[] = ['main', 'history']
export function resetOnboarding(): void {
  try {
    ALL_STEPS.forEach((step) => localStorage.removeItem(keyFor(step)))
  } catch {
    // хранилище недоступно — переживём
  }
}
