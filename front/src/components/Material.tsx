import './Material.css'

interface MaterialProps {
  eyebrow?: string // надзаголовок, напр. «Рекомендация»
  title: string
  meta?: string // «Партнёрский материал · 3 мин чтения»
  lead?: string // короткое вступление
  body?: string[] // абзацы основного текста
  image?: string // обложка; по умолчанию — фирменная заглушка
  imageAlt?: string
}

// Обложка по умолчанию — фирменная лавандовая заглушка из public/.
const DEFAULT_IMAGE = '/article-cover.svg'

// Контент материала/рекомендации внутри модалки. Сейчас — плейсхолдер;
// позже те же пропсы придут из бэкенда.
export default function Material({
  eyebrow = 'Рекомендация',
  title,
  meta,
  lead,
  body = [],
  image = DEFAULT_IMAGE,
  imageAlt = '',
}: MaterialProps) {
  return (
    <article className="material">
      <div className="material__media">
        <img className="material__img" src={image} alt={imageAlt} loading="lazy" />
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
