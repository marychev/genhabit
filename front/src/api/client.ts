// Базовый API-клиент для бэкенда GenHabit.
// Адрес берём из env (VITE_API_URL), по умолчанию — локальный бэк.
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'

// Проверка доступности бэкенда. Тело ответа не используем — важен сам факт 200.
export async function getHealth(): Promise<void> {
  const res = await fetch(`${API_URL}/api/health`)
  if (!res.ok) {
    throw new Error(`health check failed: ${res.status}`)
  }
}
