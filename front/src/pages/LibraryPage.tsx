import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Screen, Topbar, Menu } from '../components'
import { ARTICLES } from '../data/articles'
import { hhmm } from '../data/time'
import { useEvents } from '../hooks/useEvents'
import './LibraryPage.css'

// Раздел «Полезное»: помощь, философия проекта, статьи. Список карточек;
// тап проваливается в статью (/library/:slug). Контент — из data/articles.
export default function LibraryPage() {
  const navigate = useNavigate()
  const { lastEvent } = useEvents()
  const lastAt = lastEvent ? hhmm(new Date(lastEvent.createdAt)) : '—'
  const [menu, setMenu] = useState(false)

  return (
    <Screen className="library">
      <Topbar lastAt={lastAt} onBack={() => navigate('/app')} onMenu={() => setMenu(true)} />

      <section className="level">
        <h1>Полезное</h1>
        <p>Помощь, философия проекта и статьи о привычке.</p>
      </section>

      <nav className="lib-list">
        {ARTICLES.map((a) => (
          <Link className="lib-card" to={`/library/${a.slug}`} key={a.slug}>
            <span className="lib-card__eyebrow">{a.eyebrow}</span>
            <span className="lib-card__title">{a.title}</span>
            {a.lead && <span className="lib-card__lead">{a.lead}</span>}
            {a.meta && <span className="lib-card__meta">{a.meta}</span>}
          </Link>
        ))}
      </nav>

      <Menu open={menu} onClose={() => setMenu(false)} />
    </Screen>
  )
}
