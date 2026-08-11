import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import WelcomePage from './pages/WelcomePage'
import MainScreen from './pages/MainScreen'
import HistoryPage from './pages/HistoryPage'
import DayDetailPage from './pages/DayDetailPage'
import LibraryPage from './pages/LibraryPage'
import ArticlePage from './pages/ArticlePage'
import SettingsPage from './pages/SettingsPage'
import LevelsPage from './pages/LevelsPage'
import ErrorBoundary from './components/ErrorBoundary'
import './styles/global.css'

// Личное офлайн-приложение: без аккаунтов. Экраны входа/регистрации
// (src/pages/auth/*) пока не в потоке — вернём, когда появятся аккаунты.
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<WelcomePage />} />
          <Route path="/app" element={<MainScreen />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/history/:dayKey" element={<DayDetailPage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/library/:slug" element={<ArticlePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/levels" element={<LevelsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>,
)
