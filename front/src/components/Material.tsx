import './Material.css'

interface MaterialProps {
  eyebrow?: string // надзаголовок, напр. «Рекомендация»
  title: string
  meta?: string // «Партнёрский материал · 3 мин чтения»
  lead?: string // короткое вступление
  body?: string[] // абзацы основного текста
}

// Контент материала/рекомендации внутри модалки. Сейчас — плейсхолдер;
// позже те же пропсы придут из бэкенда.
export default function Material({ eyebrow = 'Рекомендация', title, meta, lead, body = [] }: MaterialProps) {
  return (
    <article className="material">
      <div className="material__media" aria-hidden>
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M7 10h10M7 14h6" />
        </svg>
      </div>

      <div className="material__eyebrow">{eyebrow}</div>
      <h2 className="material__title">{title}</h2>
      {meta && <p className="material__meta">{meta}</p>}
      {lead && <p className="material__lead">{lead}</p>}
      {body.map((para, i) => (
        <p key={i}>{para}</p>
      ))}
    </article>
  )
}
