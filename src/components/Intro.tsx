import { useEffect } from 'react'
import portrait from '../assets/joeram-li.jpg'
import { site } from '../data'

// A boot sequence: a few terminal lines come online, then the name and portrait.
// Timings live in styles.css (.boot*). The total runs about 9.5 seconds:
// lines appear until ~3.5s, the terminal holds until 6s, then the name card shows.
const LENGTH_MS = 9600

const lines = [
  ['load career', '2017 to now', 'ok'],
  ['link skills', 'build, test, automate', 'ok'],
  ['connect agents', 'skills, toolkits, MCP', 'ok'],
  ['status', '', 'online'],
]

export function Intro({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(onDone, LENGTH_MS)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') onDone()
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onDone])

  return (
    <div className="boot" role="dialog" aria-label="Intro" onClick={onDone}>
      <div className="boot__term">
        <p className="boot__cmd">
          <span className="boot__ps">&gt;</span> boot joeram.agent
        </p>
        {lines.map(([k, v, s], i) => (
          <p key={k} className="boot__line" style={{ animationDelay: `${1 + i * 0.8}s` }}>
            <span className="boot__k">{k}</span>
            <span className="boot__dots" />
            <span className="boot__v">{v}</span>
            <span className={`boot__s${s === 'online' ? ' is-online' : ''}`}>{s}</span>
          </p>
        ))}
      </div>

      <div className="boot__title">
        <div className="boot__face">
          <img src={portrait} alt="" />
        </div>
        <h2>{site.hero.name}</h2>
        <p>{site.intro.tagline}</p>
      </div>

      <button className="boot__skip" onClick={onDone}>
        Skip intro
      </button>
    </div>
  )
}
