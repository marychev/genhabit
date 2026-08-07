import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import WelcomePage from './pages/WelcomePage'
import AppPlaceholder from './pages/AppPlaceholder'
import HistoryPage from './pages/HistoryPage'
import './styles/global.css'

// Личное офлайн-приложение: без аккаунтов. Экраны входа/регистрации
// (src/pages/auth/*) пока не в потоке — вернём, когда появятся аккаунты.
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/app" element={<AppPlaceholder />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
)
