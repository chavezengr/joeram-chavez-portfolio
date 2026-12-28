import portrait from '../assets/joeram-li.jpg'
import { showResume } from '../data'

const base = import.meta.env.BASE_URL

export function Hero({ ready }: { ready: boolean }) {
  return (
    <section id="top" className={`hero${ready ? ' hero--ready' : ''}`}>
      <div className="hero__grid" aria-hidden="true" />
      <div className="hero__copy">
        <p className="status">
          <span className="status__dot" aria-hidden="true" />
          online <span className="status__sep">/</span> AI Engineer, AI Automation Specialist and Senior Software Developer
        </p>
        <h1>Joeram Chavez</h1>
        <p className="hero__lede">
          I’ve been building software since 2017 and have since expanded into AI engineering. I build AI-powered
          applications and agentic systems. I also build skills, toolkits, integrations, and automations with AI that help
          my clients run their businesses.
        </p>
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
          {showResume && (
            <a className="btn btn--ghost" href={`${base}Joeram_Chavez_Resume.pdf`} target="_blank" rel="noreferrer">
              Resume (PDF)
            </a>
          )}
        </div>
        <dl className="hero__stats">
          <div>
            <dt>Building since</dt>
            <dd>2017</dd>
          </div>
          <div>
            <dt>Teams</dt>
            <dd>6</dd>
          </div>
          <div>
            <dt>Worked across</dt>
            <dd>PH, JP, US, AU</dd>
          </div>
        </dl>
      </div>

      <div className="hero__photo">
        <img src={portrait} alt="Joeram Chavez" width={800} height={800} />
        <span className="hero__scan" aria-hidden="true" />
      </div>

      <a href="#climb" className="hero__cue" aria-label="Scroll to the climb">
        scroll
      </a>
    </section>
  )
}
