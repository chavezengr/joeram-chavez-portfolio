import { useEffect, useState } from 'react'
import { ThemePicker } from './ThemePicker'

const base = import.meta.env.BASE_URL

const sections = [
  { id: 'climb', label: 'Climb' },
  { id: 'work', label: 'Work' },
  { id: 'stack', label: 'Tech Stack' },
  { id: 'contact', label: 'Contact' },
]

// `page` says which page the nav sits on, so section links work from the chat page too.
export function Nav({ page = 'home' }: { page?: 'home' | 'chat' }) {
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const home = page === 'home'
  const to = (id: string) => (home ? `#${id}` : `${base}#${id}`)

  return (
    <header className={`nav${solid || !home ? ' nav--solid' : ''}`}>
      <a href={home ? '#top' : base} className="nav__mark" aria-label={home ? 'Back to top' : 'Back to the portfolio'}>
        <span className="nav__dot" aria-hidden="true" />
        <span className="nav__name">
          joeram<span>.agent</span>
        </span>
      </a>
      <div className="nav__right">
        <nav aria-label="Sections">
          {sections.map((s) => (
            <a key={s.id} href={to(s.id)}>
              {s.label}
            </a>
          ))}
        </nav>
        <a className={`nav__ask${home ? '' : ' is-current'}`} href={`${base}chat/`} aria-current={home ? undefined : 'page'}>
          Ask AI
        </a>
        <ThemePicker />
      </div>
    </header>
  )
}
