import portrait from '../assets/joeram-li.jpg'
import { resume, site } from '../data'

const base = import.meta.env.BASE_URL
const { hero } = site

export function Hero({ ready }: { ready: boolean }) {
  return (
    <section id="top" className={`hero${ready ? ' hero--ready' : ''}`}>
      <div className="hero__grid" aria-hidden="true" />
      <div className="hero__copy">
        <p className="status">
          <span className="status__dot" aria-hidden="true" />
          online <span className="status__sep">/</span> {hero.status}
        </p>
        <h1>{hero.name}</h1>
        <p className="hero__lede">{hero.lede}</p>
        <div className="hero__actions">
          <a className="btn btn--primary" href="#climb">
            Watch the climb
          </a>
          <a className="btn" href="#contact">
            Get in touch
          </a>
          <a className="btn" href={`${base}chat/`}>
            Ask my AI
          </a>
          {resume.showDownload && (
            <a className="btn btn--ghost" href={resume.url} target="_blank" rel="noreferrer">
              Resume (PDF)
            </a>
          )}
        </div>
        {hero.stats.length > 0 && (
          <dl className="hero__stats">
            {hero.stats.map((stat) => (
              <div key={stat.label}>
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      <div className="hero__photo">
        <img src={portrait} alt={hero.name} width={800} height={800} />
        <span className="hero__scan" aria-hidden="true" />
      </div>

      <a href="#climb" className="hero__cue" aria-label="Scroll to the climb">
        scroll
      </a>
    </section>
  )
}
