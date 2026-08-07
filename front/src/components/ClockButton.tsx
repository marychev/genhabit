import { Link } from 'react-router-dom'
import { hhmm } from '../data/time'
import { useNow } from '../hooks/useNow'
import './ClockButton.css'

interface ClockButtonBase {
  fixed?: boolean // прикрепить снизу-справа колонки (плавающая кнопка)
}
interface AsLink extends ClockButtonBase { to: string; onClick?: undefined }
interface AsAction extends ClockButtonBase {
  onClick: () => void
  to?: undefined
  locked?: boolean // кулдаун: кнопка недоступна
  elapsedMs?: number // сколько кулдауна прошло — стартовая точка заливки
  durationMs?: number // полная длительность кулдауна — скорость заливки
}
type ClockButtonProps = AsLink | AsAction

// Круглая кнопка-часы с текущим временем. Единый компонент: кнопка-действие
// на главном экране (с кулдауном-заливкой) и плавающая-навигация на истории.
export default function ClockButton(props: ClockButtonProps) {
  const { fixed = false } = props
  const time = hhmm(useNow())
  const locked = props.to === undefined && !!props.locked
  const durationMs = props.to === undefined ? props.durationMs ?? 0 : 0
  const elapsedMs = props.to === undefined ? props.elapsedMs ?? 0 : 0
  const className = `clock-btn${fixed ? ' clock-btn--fixed' : ''}${locked ? ' clock-btn--locked' : ''}`

  const inner = (
    <>
      {locked && (
        <span
          className="clock-btn__fill"
          style={{ animationDuration: `${durationMs}ms`, animationDelay: `-${elapsedMs}ms` }}
          aria-hidden
        />
      )}
      <span className="clock-btn__time">{time}</span>
      <span className="clock-btn__caption">
        {locked ? 'Подожди…' : (
          <>
            Действие: <b>Курить</b>
          </>
        )}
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
    <button className={className} type="button" onClick={props.onClick} disabled={locked}>
      {inner}
    </button>
  )
}
