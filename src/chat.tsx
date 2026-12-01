import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Nav } from './components/Nav'
import { Chat } from './components/Chat'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <div className="grain" aria-hidden="true" />
    <Nav page="chat" />
    <Chat />
  </StrictMode>,
)
