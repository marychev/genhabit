import { Link } from 'react-router-dom'
import { hhmm } from '../data/time'
import { useNow } from '../hooks/useNow'
import './ClockButton.css'

interface ClockButtonProps {
  to: string
  ariaLabel?: string
}

// Круглая кнопка с текущим временем (живые часы). Прикреплена снизу-справа,
// переиспользуется на нескольких экранах (история, статистика и т.д.).
export default function ClockButton({ to, ariaLabel = 'К таймеру' }: ClockButtonProps) {
  const time = hhmm(useNow())

  return (
    <Link className="clock-btn" to={to} aria-label={ariaLabel}>
      <span className="clock-btn__time">{time}</span>
    </Link>
  )
}
