import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Screen, Topbar, Menu, Material } from '../components'
import { articleBySlug } from '../data/articles'
import { hhmm } from '../data/time'
import { useEvents } from '../hooks/useEvents'

// Одна статья раздела «Полезное» (/library/:slug). Текст рендерит общий
// компонент Material; сам контент берётся из data/articles по slug.
export default function ArticlePage() {
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const { lastEvent } = useEvents()
  const lastAt = lastEvent ? hhmm(new Date(lastEvent.createdAt)) : '—'
  const [menu, setMenu] = useState(false)

  const article = articleBySlug(slug)

  return (
    <Screen className="article-page">
      <Topbar lastAt={lastAt} onBack={() => navigate('/library')} onMenu={() => setMenu(true)} />

      {article ? (
        <Material
          eyebrow={article.eyebrow}
          title={article.title}
          meta={article.meta}
          lead={article.lead}
          body={article.body}
          image={article.image}
          imageAlt={article.title}
        />
      ) : (
        <section className="level">
          <p>Статья не найдена.</p>
        </section>
      )}

      <Menu open={menu} onClose={() => setMenu(false)} />
    </Screen>
  )
}
