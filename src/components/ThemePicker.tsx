import { useEffect, useRef, useState } from 'react'
import { applyTheme, readSavedTheme, themes, type ThemeId } from '../themes'

// A small command palette in the spirit of Grok CLI's `/theme` picker.
// Press "/" anywhere (outside a text field) or click the button to open it.
export function ThemePicker() {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState<ThemeId>(readSavedTheme)
  const [cursor, setCursor] = useState(0)
  const boxRef = useRef<HTMLDivElement>(null)

  // Keep "auto" in step with the OS setting.
  useEffect(() => {
    applyTheme(current)
    if (current !== 'auto') return
    const mq = window.matchMedia('(prefers-color-scheme: light)')
    const onChange = () => applyTheme('auto')
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [current])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)
      if (!open && e.key === '/' && !typing) {
        e.preventDefault()
        setCursor(Math.max(0, themes.findIndex((t) => t.id === current)))
        setOpen(true)
        return
      }
      if (!open) return
      if (e.key === 'Escape') setOpen(false)
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setCursor((c) => (c + 1) % themes.length)
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        setCursor((c) => (c - 1 + themes.length) % themes.length)
      }
      if (e.key === 'Enter') {
        e.preventDefault()
        choose(themes[cursor].id)
      }
    }
    const onClick = (e: MouseEvent) => {
      if (open && boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('mousedown', onClick)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('mousedown', onClick)
    }
  })

  function choose(id: ThemeId) {
    setCurrent(id)
    setOpen(false)
  }

  return (
    <div className="theme" ref={boxRef}>
      <button
        className="theme__btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          setCursor(Math.max(0, themes.findIndex((t) => t.id === current)))
          setOpen((o) => !o)
        }}
      >
        <span className="theme__slash">/</span>theme
      </button>
      {open && (
        <div className="theme__panel" role="listbox" aria-label="Theme">
          <p className="theme__prompt">
            <span>&gt;</span> /theme <span className="cursor" />
          </p>
          {themes.map((t, i) => (
            <button
              key={t.id}
              role="option"
              aria-selected={t.id === current}
              className={`theme__opt${i === cursor ? ' is-cursor' : ''}`}
              onMouseEnter={() => setCursor(i)}
              onClick={() => choose(t.id)}
            >
              <span className="theme__swatch" aria-hidden="true">
                {t.swatch.map((c) => (
                  <i key={c} style={{ background: c }} />
                ))}
              </span>
              <span className="theme__name">{t.name}</span>
              <span className="theme__note">{t.id === current ? 'active' : t.note}</span>
            </button>
          ))}
          <p className="theme__hint">Up and down to move, Enter to pick, Esc to close</p>
        </div>
      )}
    </div>
  )
}
