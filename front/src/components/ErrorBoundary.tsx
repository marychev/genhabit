import { Component, type ErrorInfo, type ReactNode } from 'react'
import './ErrorBoundary.css'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  error: Error | null
}

// Верхнеуровневый перехватчик ошибок рендера: вместо «белого экрана» показываем
// понятный экран с кнопкой перезагрузки. Error boundaries в React обязаны быть
// класс-компонентами (хуками это пока не выразить). Держим его самодостаточным —
// без Screen/роутера и прочих внутренностей приложения, чтобы фолбэк не упал сам.
export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // Логируем в консоль — единственный «дневник» в офлайн-приложении.
    console.error('Перехвачена ошибка рендера:', error, info.componentStack)
  }

  private reload = () => {
    window.location.reload()
  }

  render(): ReactNode {
    const { error } = this.state
    if (!error) return this.props.children

    return (
      <div className="errbound">
        <div className="errbound__card">
          <div className="errbound__icon" aria-hidden="true">
            !
          </div>
          <h1 className="errbound__title">Что-то пошло не так</h1>
          <p className="errbound__text">
            Приложение столкнулось с ошибкой. Ваши данные сохранены — попробуйте перезагрузить.
          </p>
          <button type="button" className="btn btn-primary btn-lg" onClick={this.reload}>
            Перезагрузить
          </button>

          {import.meta.env.DEV && (
            <pre className="errbound__details">{error.stack || String(error)}</pre>
          )}
        </div>
      </div>
    )
  }
}
