import type { ReactNode } from 'react'
import './Dial.css'

interface DialProps {
  time: string // крупная строка по центру, напр. «21:21»
  caption?: ReactNode // подпись под временем, напр. «Действие: —»
  onClick?: () => void // если задан — кружок становится кнопкой (отметить действие)
  ariaLabel?: string
}

// Большой круг-циферблат. С onClick — это кнопка действия («крестик»),
// без него — просто индикатор.
export default function Dial({ time, caption, onClick, ariaLabel }: DialProps) {
  const inner = (
    <>
      <span className="dial__time">{time}</span>
      {caption && <span className="dial__caption">{caption}</span>}
    </>
  )

  if (onClick) {
    return (
      <button className="dial" type="button" onClick={onClick} aria-label={ariaLabel}>
        {inner}
      </button>
    )
  }
  return <div className="dial">{inner}</div>
}
