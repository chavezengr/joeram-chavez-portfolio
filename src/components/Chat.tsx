import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'

const base = import.meta.env.BASE_URL
// Address of the Cloudflare Worker (worker/). Set in .env.production; see worker/README.md.
const API = (import.meta.env.VITE_CHAT_API as string | undefined)?.replace(/\/$/, '')

const MAX_CHARS = 500
const MAX_TURNS = 8 // matches the Worker: only the latest messages are sent

const suggestions = [
  'What does he do at SelrAI?',
  'What AI tools does he build with?',
  'How did he go from developer to AI?',
  "Can he help automate my team's work?",
]

type Msg = { role: 'user' | 'assistant'; content: string; error?: boolean }

const notes = {
  rate_limited: "You've reached the limit of 20 messages an hour. Please try again later, or reach Joeram through the contact form.",
  busy: 'The assistant is busy right now. Please try again in a minute, or reach Joeram through the contact form.',
  offline: "The assistant isn't connected yet. Please reach Joeram through the contact form.",
}

export function Chat() {
  // Kept in memory only: the conversation is gone when the tab closes.
  const [messages, setMessages] = useState<Msg[]>([])
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [messages])

  async function send(text: string) {
    const question = text.trim().slice(0, MAX_CHARS)
    if (!question || busy) return
    const history = [...messages.filter((m) => !m.error), { role: 'user' as const, content: question }]
    setMessages([...messages, { role: 'user', content: question }, { role: 'assistant', content: '' }])
    setDraft('')
    setBusy(true)

    const setReply = (content: string, error = false) =>
      setMessages((all) => [...all.slice(0, -1), { role: 'assistant', content, error }])

    try {
      if (!API) return setReply(notes.offline, true)
      const res = await fetch(`${API}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history.slice(-MAX_TURNS).map(({ role, content }) => ({ role, content })) }),
      })
      if (res.status === 429) return setReply(notes.rate_limited, true)
      if (!res.ok || !res.body) return setReply(notes.busy, true)

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let answer = ''
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        answer += decoder.decode(value, { stream: true })
        setReply(answer)
      }
      if (!answer.trim()) setReply(notes.busy, true)
    } catch {
      setReply(notes.busy, true)
    } finally {
      setBusy(false)
      inputRef.current?.focus()
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    send(draft)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send(draft)
    }
  }

  const empty = messages.length === 0

  return (
    <main className="chat">
      <header className="chat__head">
        <p className="eyebrow">// ask ai</p>
        <h1>Ask about Joeram</h1>
        <p className="chat__lede">An AI assistant that answers from his roles, projects and tech stack on this portfolio.</p>
      </header>

      <div className="chat__log" role="log" aria-live="polite" aria-label="Conversation">
        {empty && (
          <div className="chat__empty">
            <p className="chat__prompt">
              <span>&gt;</span> pick a question or type your own <span className="cursor" />
            </p>
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`msg msg--${m.role}${m.error ? ' msg--note' : ''}`}>
            <p className="msg__who">{m.role === 'user' ? 'you' : 'joeram.agent'}</p>
            <p className="msg__text">
              {m.content}
              {m.role === 'assistant' && busy && i === messages.length - 1 && <span className="cursor" />}
              {m.error && (
                <>
                  {' '}
                  <a href={`${base}#contact`}>Open the contact form</a>
                </>
              )}
            </p>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <div className="chat__dock">
        <ul className="chat__suggest" aria-label="Suggested questions">
          {suggestions.map((s) => (
            <li key={s}>
              <button type="button" onClick={() => send(s)} disabled={busy}>
                {s}
              </button>
            </li>
          ))}
        </ul>
        <form className="chat__form" onSubmit={onSubmit}>
          <textarea
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            maxLength={MAX_CHARS}
            rows={1}
            placeholder="Ask about his roles, projects or tools"
            aria-label="Your question"
          />
          <span className="chat__count" aria-hidden="true">
            {draft.length}/{MAX_CHARS}
          </span>
          <button className="btn btn--primary" disabled={busy || !draft.trim()}>
            {busy ? 'Thinking' : 'Send'}
          </button>
        </form>
        <p className="chat__fine">
          AI answers can be wrong, so check anything important with Joeram. This chat is not saved.
        </p>
      </div>
    </main>
  )
}
