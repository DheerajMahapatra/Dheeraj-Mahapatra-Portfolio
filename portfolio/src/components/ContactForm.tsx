import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { profile } from '../data/portfolioData'

/**
 * Contact form.
 * ─ If `VITE_CONTACT_ENDPOINT` is set at build time (Formspree, Basin, a
 *   serverless function…), the form POSTs JSON there and only reports success
 *   when the endpoint answers 2xx.
 * ─ With no endpoint configured there is no backend, so the form validates,
 *   then opens the visitor's mail app with the message pre-filled (mailto:).
 *   It never fakes a "sent" state in that mode.
 */

type Field = 'name' | 'email' | 'message'
type Values = Record<Field, string>
type Errors = Partial<Record<Field, string>>
type Touched = Partial<Record<Field, boolean>>
type Status =
  | { kind: 'idle' }
  | { kind: 'fix' }
  | { kind: 'sending' }
  | { kind: 'sent'; name: string; email: string }
  | { kind: 'mailto'; href: string }
  | { kind: 'error'; message: string }

const EMPTY: Values = { name: '', email: '', message: '' }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const LIMITS = { name: 80, message: 2000 }
const ENDPOINT = (import.meta.env.VITE_CONTACT_ENDPOINT ?? '').trim()

function validate(v: Values): Errors {
  const errs: Errors = {}
  const name = v.name.trim()
  const email = v.email.trim()
  const message = v.message.trim()
  if (name.length < 2) errs.name = 'Please tell me your name (at least 2 characters).'
  else if (name.length > LIMITS.name) errs.name = `Please keep your name under ${LIMITS.name} characters.`
  if (!email) errs.email = 'An email address is needed so I can reply.'
  else if (!EMAIL_RE.test(email)) errs.email = 'That email doesn’t look right — try name@example.com.'
  if (message.length < 10) errs.message = 'Add a little more detail (at least 10 characters).'
  else if (message.length > LIMITS.message) errs.message = `Please keep it under ${LIMITS.message.toLocaleString()} characters.`
  return errs
}

function buildMailto(v: Values): string {
  const name = v.name.trim()
  const email = v.email.trim()
  const message = v.message.trim()
  const subject = `Portfolio enquiry from ${name}`
  const body = `Hi Dheeraj,\n\n${message}\n\n— ${name}\n${email}`
  return `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}

const inputCls = (bad: boolean) =>
  `w-full rounded-xl border bg-white/90 px-3.5 py-3 text-[14.5px] text-ink placeholder:text-ink/50 outline-none transition focus:border-signal focus:ring-2 focus:ring-signal/25 ${
    bad ? 'border-signal ring-2 ring-signal/15' : 'border-ink/20'
  }`
const labelCls = 'flex items-baseline justify-between gap-2 font-mono text-[10.5px] font-semibold uppercase tracking-[.14em] text-ink/70'

export default function ContactForm() {
  const [values, setValues] = useState<Values>(EMPTY)
  const [touched, setTouched] = useState<Touched>({})
  const [honeypot, setHoneypot] = useState('')
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const nameRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const messageRef = useRef<HTMLTextAreaElement>(null)

  const liveErrors = useMemo(() => validate(values), [values])
  const sending = status.kind === 'sending'
  const busy = sending

  const onChange = (field: Field) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = e.target.value
    setValues(v => ({ ...v, [field]: value }))
    if (status.kind !== 'idle' && status.kind !== 'sending') setStatus({ kind: 'idle' })
  }
  const onBlur = (field: Field) => () => setTouched(t => ({ ...t, [field]: true }))

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (busy) return
    if (honeypot.trim()) return // bot filled the hidden field — drop silently

    const errs = validate(values)
    setTouched({ name: true, email: true, message: true })
    if (Object.keys(errs).length) {
      setStatus({ kind: 'fix' })
      if (errs.name) nameRef.current?.focus()
      else if (errs.email) emailRef.current?.focus()
      else messageRef.current?.focus()
      return
    }

    const name = values.name.trim()
    const email = values.email.trim()
    const message = values.message.trim()

    if (!ENDPOINT) {
      const href = buildMailto(values)
      setStatus({ kind: 'mailto', href })
      // Hand off to the visitor's mail client; nothing is sent from the page itself.
      window.location.href = href
      return
    }

    setStatus({ kind: 'sending' })
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name, email, message, subject: `Portfolio enquiry from ${name}` }),
      })
      if (!res.ok) throw new Error(`the form service replied with status ${res.status}`)
      setStatus({ kind: 'sent', name, email })
      setValues(EMPTY)
      setTouched({})
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'network error'
      setStatus({ kind: 'error', message: detail })
    }
  }

  const showErr = (f: Field) => (touched[f] ? liveErrors[f] : undefined)

  return (
    <form noValidate onSubmit={onSubmit} aria-label="Contact form"
      className="rounded-[22px] border border-ink/10 bg-cream p-5 text-ink shadow-[0_24px_44px_-24px_rgba(55,6,0,.75)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-hand text-[28px] font-semibold leading-none text-signal-deep">or drop a note</p>
          <h3 className="mt-1.5 text-[21px] font-extrabold tracking-[-.025em]">Send a message</h3>
        </div>
        <span className="rounded-full border border-ink/20 bg-white/85 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[.12em] text-ink/70">
          ✦ No spam, ever
        </span>
      </div>

      {/* honeypot — hidden from people, tempting to bots */}
      <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden>
        <label htmlFor="cf-website">Website</label>
        <input id="cf-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={honeypot}
          onChange={e => setHoneypot(e.target.value)} />
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-name" className={labelCls}>
            <span>Name <span className="text-signal-deep" aria-hidden>*</span></span>
            <span className="font-normal normal-case tracking-normal text-ink/60">required</span>
          </label>
          <input ref={nameRef} id="cf-name" name="name" type="text" autoComplete="name" placeholder="Your name"
            required maxLength={LIMITS.name + 20} value={values.name} onChange={onChange('name')} onBlur={onBlur('name')}
            aria-required="true" aria-invalid={!!showErr('name')} aria-describedby={showErr('name') ? 'cf-name-err' : undefined}
            className={`mt-1.5 ${inputCls(!!showErr('name'))}`} />
          {showErr('name') && <p id="cf-name-err" className="mt-1.5 font-mono text-[11px] leading-snug text-signal-deep">▲ {showErr('name')}</p>}
        </div>

        <div>
          <label htmlFor="cf-email" className={labelCls}>
            <span>Email <span className="text-signal-deep" aria-hidden>*</span></span>
            <span className="font-normal normal-case tracking-normal text-ink/60">so I can reply</span>
          </label>
          <input ref={emailRef} id="cf-email" name="email" type="email" inputMode="email" autoComplete="email" placeholder="you@example.com"
            required value={values.email} onChange={onChange('email')} onBlur={onBlur('email')}
            aria-required="true" aria-invalid={!!showErr('email')} aria-describedby={showErr('email') ? 'cf-email-err' : undefined}
            className={`mt-1.5 ${inputCls(!!showErr('email'))}`} />
          {showErr('email') && <p id="cf-email-err" className="mt-1.5 font-mono text-[11px] leading-snug text-signal-deep">▲ {showErr('email')}</p>}
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="cf-message" className={labelCls}>
          <span>Message <span className="text-signal-deep" aria-hidden>*</span></span>
          <span className="font-normal normal-case tracking-normal text-ink/60">{values.message.length} / {LIMITS.message.toLocaleString()}</span>
        </label>
        <textarea ref={messageRef} id="cf-message" name="message" rows={4} placeholder="A role, a project, or just a dataset worth poking at…"
          required value={values.message} onChange={onChange('message')} onBlur={onBlur('message')}
          aria-required="true" aria-invalid={!!showErr('message')} aria-describedby={showErr('message') ? 'cf-message-err' : undefined}
          className={`mt-1.5 resize-y leading-relaxed ${inputCls(!!showErr('message'))}`} />
        {showErr('message') && <p id="cf-message-err" className="mt-1.5 font-mono text-[11px] leading-snug text-signal-deep">▲ {showErr('message')}</p>}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <button type="submit" disabled={busy} aria-busy={sending}
          className="cf-submit group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-mono text-[11px] font-semibold uppercase tracking-[.13em] text-paper transition duration-300 hover:-translate-y-0.5 hover:bg-signal-deep disabled:cursor-wait disabled:opacity-60">
          {sending ? 'Sending…' : ENDPOINT ? 'Send message' : 'Open email draft'}
          <span aria-hidden className="transition-transform group-hover:translate-x-0.5">{ENDPOINT ? '↗' : '✉'}</span>
        </button>
        <p className="max-w-[36ch] font-mono text-[10px] uppercase leading-relaxed tracking-[.08em] text-ink/65">
          {ENDPOINT
            ? 'Delivered through the site’s form endpoint.'
            : 'Opens your mail app with the message ready to send — nothing leaves this page.'}
        </p>
      </div>

      {/* status / result region */}
      <div aria-live="polite" role="status">
        {status.kind === 'fix' && (
          <p className="mt-4 rounded-xl border border-signal/30 bg-signal/[.07] px-3.5 py-2.5 font-mono text-[11px] leading-relaxed text-ink/85">
            ▲ Almost — fix the highlighted field{Object.keys(liveErrors).length === 1 ? '' : 's'} above and try again.
          </p>
        )}
        {status.kind === 'sent' && (
          <div className="mt-4 rounded-xl border border-ink/15 bg-ink px-3.5 py-3 text-paper">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[.13em] text-[#7dffb0]">● Message sent</p>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-paper/90">
              Thanks {status.name.split(' ')[0]} — your message is on its way. I’ll reply to {status.email} as soon as I can.
            </p>
          </div>
        )}
        {status.kind === 'mailto' && (
          <div className="mt-4 rounded-xl border border-signal/35 bg-signal/[.07] px-3.5 py-3">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[.13em] text-signal-deep">✉ One more step</p>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink/85">
              Your email app should now be open with this message ready to send — <strong>press Send there</strong> and it lands in my inbox.
              Nothing has been sent from this page yet.
            </p>
            <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10.5px] uppercase tracking-[.08em]">
              <a href={status.href} className="font-semibold text-signal-deep underline decoration-signal/45 underline-offset-4 hover:decoration-signal-deep">
                Open the draft again ↗
              </a>
              <a href={`mailto:${profile.email}`} className="text-ink/70 underline decoration-ink/35 underline-offset-4 hover:text-ink">
                Or email {profile.email}
              </a>
            </p>
          </div>
        )}
        {status.kind === 'error' && (
          <div className="mt-4 rounded-xl border border-signal/40 bg-signal/[.08] px-3.5 py-3">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[.13em] text-signal-deep">▲ Couldn’t send that</p>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink/85">
              {status.message.charAt(0).toUpperCase() + status.message.slice(1)}. Please try again in a moment, or{' '}
              <a href={buildMailto(values)} className="font-semibold text-signal-deep underline decoration-signal/45 underline-offset-4">open an email draft instead</a>{' '}
              — or write straight to{' '}
              <a href={`mailto:${profile.email}`} className="font-semibold text-signal-deep underline decoration-signal/45 underline-offset-4">{profile.email}</a>.
            </p>
          </div>
        )}
      </div>
    </form>
  )
}
