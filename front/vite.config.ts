/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// В Docker с Docker Desktop (WSL2) события файловой системы через bind-mount
// не всегда доходят до контейнера — тогда нужен polling. При нативном
// Docker Engine внутри WSL polling не нужен. Флаг WATCH_POLLING позволяет
// переключать это без правок кода (см. docker-compose.yml).
const usePolling = process.env.WATCH_POLLING === 'true'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    watch: usePolling ? { usePolling: true } : undefined,
  },
  // Тесты — чистая логика (data/*), браузер не нужен → окружение node.
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
