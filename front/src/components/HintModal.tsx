import Modal from './Modal'
import Button from './Button'
import './HintModal.css'

interface HintModalProps {
  open: boolean
  onClose: () => void
  title: string // обязательный
  text: string // обязательный
  actionLabel?: string // текст кнопки, по умолчанию «Понятно»
  onAction?: () => void // действие кнопки, по умолчанию = onClose (напр. переход — колбеком)
}

// Простая модалка-подсказка: заголовок + текст + одна кнопка.
// Кнопка по умолчанию просто закрывает; переопредели actionLabel/onAction под кастом.
export default function HintModal({
  open,
  onClose,
  title,
  text,
  actionLabel = 'Понятно',
  onAction,
}: HintModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={<Button onClick={onAction ?? onClose}>{actionLabel}</Button>}
    >
      <p className="hint-modal__text">{text}</p>
    </Modal>
  )
}
