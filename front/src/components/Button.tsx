import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

type Variant = 'primary' | 'ghost'
type Size = 'md' | 'lg'

interface BaseProps {
  variant?: Variant
  size?: Size
  children: ReactNode
}

// Ссылка-кнопка (навигация) — когда задан `to`.
interface LinkButtonProps extends BaseProps {
  to: string
}

// Обычная кнопка — когда `to` не задан.
interface ActionButtonProps extends BaseProps {
  to?: undefined
  type?: 'button' | 'submit'
  onClick?: () => void
}

type ButtonProps = LinkButtonProps | ActionButtonProps

// Единая кнопка приложения: одинаковый вид у навигации и действий.
export default function Button(props: ButtonProps) {
  const { variant = 'primary', size = 'md', children } = props
  const className = `btn btn-${variant}${size === 'lg' ? ' btn-lg' : ''}`

  if (props.to !== undefined) {
    return (
      <Link className={className} to={props.to}>
        {children}
      </Link>
    )
  }

  return (
    <button className={className} type={props.type ?? 'button'} onClick={props.onClick}>
      {children}
    </button>
  )
}
