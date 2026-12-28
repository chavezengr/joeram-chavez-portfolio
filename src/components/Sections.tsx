import { useState, type FormEvent } from 'react'
import { contact, projects, toolkit } from '../data'
import { icons, type Icon, type IconName } from '../icons'

function ToolIcon({ name }: { name: IconName }) {
  const icon: Icon = icons[name]
  return (
    <svg className={`tool-icon${icon.line ? ' tool-icon--line' : ''}`} viewBox={`0 0 ${icon.box} ${icon.box}`} aria-hidden="true">
      <path d={icon.d} />
    </svg>
  )
}

export function Projects() {
  return (
    <section id="work" className="section">
      <header className="section-head" data-reveal>
        <p className="eyebrow">// selected work</p>
        <h2>Things I built along the way</h2>
      </header>
      <div className="projects">
        {projects.map((p, i) => (
          <article key={p.title} className="project" data-reveal style={{ transitionDelay: `${(i % 3) * 80}ms` }}>
            <p className="project__tag">{p.tag}</p>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export function Toolkit() {
  return (
    <section id="stack" className="section">
      <header className="section-head" data-reveal>
        <p className="eyebrow">// tech stack</p>
        <h2>What I work with</h2>
      </header>
      <div className="toolkit">
        {toolkit.map((g) => (
          <div key={g.title} className="toolkit__group" data-reveal>
            <h3>{g.title}</h3>
            <ul>
              {g.items.map((s) => (
                <li key={s.name}>
                  <ToolIcon name={s.icon} />
                  {s.name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="awards" data-reveal>
        <p>
          <b>Team of the Year</b> FPT Software Philippines, 2020
        </p>
        <p>
          <b>3rd Place, ChatAI Contest PSIT</b> Fujitsu Philippines, 2025
        </p>
        <p>
          <b>BS Computer Engineering</b> Cebu Institute of Technology University, 2017
        </p>
      </div>
    </section>
  )
}

type Status = 'idle' | 'sending' | 'sent' | 'error'

const svg = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'currentColor' }

const githubIcon = (
  <svg {...svg}>
    <path d="M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57v-2.04c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.83 1.24 1.83 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22v3.29c0 .32.21.7.82.58A12 12 0 0 0 12 .3Z" />
  </svg>
)

const links = [
  {
    label: 'Email',
    value: contact.email,
    href: `mailto:${contact.email}`,
    external: false,
    icon: (
      <svg {...svg} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 7 9 6 9-6" />
      </svg>
    ),
  },
  {
    label: 'LinkedIn',
    value: 'in/joeram-chavez',
    href: contact.linkedin,
    external: true,
    icon: (
      <svg {...svg}>
        <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
      </svg>
    ),
  },
  {
    label: 'GitHub (personal)',
    value: 'chavezengr',
    href: contact.github,
    external: true,
    icon: githubIcon,
  },
  {
    label: 'GitHub (personal)',
    value: 'ram-selrai',
    href: contact.githubPersonal,
    external: true,
    icon: githubIcon,
  },
]

export function Contact() {
  const [status, setStatus] = useState<Status>('idle')

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setStatus('sending')
    try {
      const res = await fetch(contact.formspree, {
        method: 'POST',
        body: new FormData(e.currentTarget),
        headers: { Accept: 'application/json' },
      })
      setStatus(res.ok ? 'sent' : 'error')
    } catch {
      setStatus('error')
    }
  }

  return (
    <section id="contact" className="section contact">
      <header className="section-head" data-reveal>
        <p className="eyebrow">// contact</p>
        <h2>Have work that should run itself?</h2>
        <p className="section-lede section-lede--wide">
          Tell me what eats your team's week, and I'll show you how AI can fast-track the automation or software build.
        </p>
      </header>
      <div className="contact__grid">
        <ul className="contact__links" data-reveal>
          {links.map((l) => (
            <li key={l.href}>
              <a
                className="contact__card"
                href={l.href}
                {...(l.external ? { target: '_blank', rel: 'noreferrer' } : {})}
              >
                <span className="contact__icon" aria-hidden="true">
                  {l.icon}
                </span>
                <span className="contact__text">
                  <span className="contact__label">{l.label}</span>
                  <span className="contact__value">{l.value}</span>
                </span>
                <span className="contact__arrow" aria-hidden="true">
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>

        {status === 'sent' ? (
          <div className="form form--done" data-reveal>
            <h3>Thanks, message received.</h3>
            <p>I will reply to your email soon.</p>
          </div>
        ) : (
          <form className="form" onSubmit={onSubmit} data-reveal>
            <label>
              <span>Name</span>
              <input name="name" autoComplete="name" required />
            </label>
            <label>
              <span>Email</span>
              <input name="email" type="email" autoComplete="email" required />
            </label>
            <label>
              <span>Message</span>
              <textarea name="message" rows={5} required />
            </label>
            <button className="btn btn--primary" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending...' : 'Send message'}
            </button>
            {status === 'error' && (
              <p className="form__error" role="alert">
                That did not go through. Please email me directly instead.
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <p className="footer__credits">
        <span>// end of log. designed and built by</span> Joeram Chavez
      </p>
      <p className="footer__small">Cebu City, Philippines &middot; {new Date().getFullYear()}</p>
    </footer>
  )
}
