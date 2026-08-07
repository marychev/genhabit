import { Link } from 'react-router-dom'
import { hhmm } from '../data/time'
import { useNow } from '../hooks/useNow'
import './ClockButton.css'

interface ClockButtonBase {
  fixed?: boolean // прикрепить снизу-справа колонки (плавающая кнопка)
}
interface AsLink extends ClockButtonBase { to: string; onClick?: undefined }
interface AsAction extends ClockButtonBase { onClick: () => void; to?: undefined }
type ClockButtonProps = AsLink | AsAction

// Круглая кнопка-часы с текущим временем. Единый компонент: кнопка-действие
// на главном экране и плавающая-навигация на истории.
export default function ClockButton(props: ClockButtonProps) {
  const { fixed = false } = props
  const time = hhmm(useNow())
  const className = `clock-btn${fixed ? ' clock-btn--fixed' : ''}`

  const inner = (
    <>
      <span className="clock-btn__time">{time}</span>
      <span className="clock-btn__caption">
        Действие: <b>Курить</b>
      </span>
    </>
  )

  if (props.to !== undefined) {
    return (
      <Link className={className} to={props.to}>
        {inner}
      </Link>
    )
  }
  return (
    <button className={className} type="button" onClick={props.onClick}>
      {inner}
    </button>
  )
}
