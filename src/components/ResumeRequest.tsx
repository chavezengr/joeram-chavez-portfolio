import { useEffect, useRef, useState, type FormEvent } from 'react'
import { contact } from '../data'

type Status = 'idle' | 'sending' | 'sent' | 'error'

// A small dialog where a recruiter asks for the latest resume. It posts to the same
// Formspree inbox as the contact form, with its own subject line so requests stand out.
export function ResumeRequest({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [status, setStatus] = useState<Status>('idle')

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      setStatus('idle')
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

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
    <dialog
      ref={ref}
      className="request"
      aria-labelledby="request-title"
      onClose={onClose}
      // A click on the dimmed area around the box closes it.
      onClick={(e) => e.target === ref.current && onClose()}
    >
      {status === 'sent' ? (
        <div className="form form--done">
          <h3 id="request-title">Thanks, request received.</h3>
          <p>I will email my latest resume to you soon.</p>
          <button type="button" className="btn" onClick={onClose}>
            Close
          </button>
        </div>
      ) : (
        <form className="form" onSubmit={onSubmit}>
          <div className="request__head">
            <h3 id="request-title">Request my updated resume</h3>
            <p>Leave your details and I will email the latest version to you.</p>
          </div>
          <input type="hidden" name="_subject" value="Resume request from the portfolio" />
          <input type="hidden" name="request" value="Updated resume" />
          <label>
            <span>Name</span>
            <input name="name" autoComplete="name" required />
          </label>
          <label>
            <span>Email</span>
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label>
            <span>Company (optional)</span>
            <input name="company" autoComplete="organization" />
          </label>
          <label>
            <span>Role you are hiring for (optional)</span>
            <textarea name="message" rows={3} />
          </label>
          {/* Hidden from people. Formspree drops any submission that fills it in. */}
          <input className="request__trap" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <div className="request__actions">
            <button className="btn btn--primary" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending...' : 'Send request'}
            </button>
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Cancel
            </button>
          </div>
          {status === 'error' && (
            <p className="form__error" role="alert">
              That did not go through. Please email me directly instead.
            </p>
          )}
        </form>
      )}
    </dialog>
  )
}
