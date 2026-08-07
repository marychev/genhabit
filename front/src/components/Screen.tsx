import type { CSSProperties, ReactNode } from 'react'

interface ScreenProps {
  children: ReactNode
  className?: string
  style?: CSSProperties
}

// Каркас экрана: центрированная колонка `.app` (max-width, паддинги, flex).
export default function Screen({ children, className, style }: ScreenProps) {
  return (
    <main className={className ? `app ${className}` : 'app'} style={style}>
      {children}
    </main>
  )
}
