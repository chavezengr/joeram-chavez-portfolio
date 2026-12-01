import { useState } from 'react'
import { Intro } from './components/Intro'
import { Nav } from './components/Nav'
import { Hero } from './components/Hero'
import { Ladder } from './components/Ladder'
import { Projects, Toolkit, Contact, Footer } from './components/Sections'
import { useReducedMotion, useReveal } from './hooks'

const SEEN_KEY = 'jc-intro-seen'

function introAlreadySeen() {
  try {
    return sessionStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return false
  }
}

export default function App() {
  const reduced = useReducedMotion()
  const [showIntro, setShowIntro] = useState(() => !reduced && !introAlreadySeen())
  useReveal()

  const endIntro = () => {
    try {
      sessionStorage.setItem(SEEN_KEY, '1')
    } catch {
      /* private mode: the intro just plays again next visit */
    }
    setShowIntro(false)
  }

  return (
    <>
      {showIntro && <Intro onDone={endIntro} />}
      <div className="grain" aria-hidden="true" />
      <Nav />
      <main>
        <Hero ready={!showIntro} />
        <Ladder reduced={reduced} />
        <Projects />
        <Toolkit />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
