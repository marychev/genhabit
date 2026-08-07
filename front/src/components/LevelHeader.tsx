import './LevelHeader.css'

interface LevelHeaderProps {
  level: number
  note: string // подпись под уровнем
}

// Центрированный заголовок уровня. Общий для главного экрана и истории.
export default function LevelHeader({ level, note }: LevelHeaderProps) {
  return (
    <section className="level">
      <h1>Уровень: {level}</h1>
      <p>{note}</p>
    </section>
  )
}
