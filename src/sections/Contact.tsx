import { useMemo, useState, type FormEvent } from 'react'
import { AsciiCanvas } from '../components/AsciiCanvas'
import { Select } from '../components/Select'
import { nightSky } from '../ascii/patterns'
import { CONTACT_EMAIL, PROJECT_TYPES, TIMELINES } from '../content'

const NIGHT = { glyph: '#55555f', wis: '#9ea1ff' }
const skyFont = (w: number) => (w < 600 ? 9 : 11)

/** Always night: the mountain after sunset. The form composes an email; no backend needed yet. */
export function Contact() {
  const sky = useMemo(() => nightSky(), [])
  const [type, setType] = useState(PROJECT_TYPES[0])
  const [sent, setSent] = useState(false)

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    const name = String(d.get('name') || '')
    const body = [
      `Name: ${name}`,
      `Email: ${d.get('email') || ''}`,
      `Project: ${type}`,
      `Timeline: ${d.get('timeline') || ''}`,
      '',
      String(d.get('about') || ''),
    ].join('\n')
    const subject = `New project: ${type}${name ? ` (${name})` : ''}`
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setSent(true)
  }

  return (
    <section className="band night" id="contact">
      <div className="sky" aria-hidden="true">
        <AsciiCanvas
          subject={sky}
          fontSize={skyFont}
          label="Night sky over a distant mountain"
          onField={(f) => f && (f.colours = NIGHT)}
        />
      </div>
      <div className="wrap contact">
        <div>
          <p className="eyebrow mono">
            <span>05</span> Contact
          </p>
          <h2 className="cta-h">
            Start a<br />
            project<span className="blink" aria-hidden="true" />
          </h2>
          <p className="lede">
            Tell us a little about it. We reply the same working day, usually with a time for a call.
          </p>
          <p className="mono direct">
            or write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </p>
        </div>
        <form className="term" onSubmit={submit}>
          <div className="term-top mono" aria-hidden="true">
            <i />
            <i />
            <i />
            <span>new-project.sh</span>
          </div>
          <label className="row">
            <span className="mono">&gt; name</span>
            <input name="name" autoComplete="name" required placeholder="Your name" />
          </label>
          <label className="row">
            <span className="mono">&gt; email</span>
            <input name="email" type="email" autoComplete="email" required placeholder="you@company.com" />
          </label>
          <fieldset className="row">
            <legend className="mono">&gt; project</legend>
            <div className="chips">
              {PROJECT_TYPES.map((t) => (
                <label key={t} className={t === type ? 'chip on' : 'chip'}>
                  <input type="radio" name="type" value={t} checked={t === type} onChange={() => setType(t)} />
                  {t}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="row">
            <span className="mono" id="timeline-label">
              &gt; timeline
            </span>
            <Select name="timeline" options={TIMELINES} defaultValue={TIMELINES[1]} labelledBy="timeline-label" />
          </div>
          <label className="row">
            <span className="mono">&gt; about</span>
            <textarea name="about" rows={4} placeholder="What should the site do, and who is it for?" />
          </label>
          <div className="send">
            <button type="submit" className="go">
              Send <span aria-hidden="true">→</span>
            </button>
            <span className="mono small" aria-live="polite">
              {sent ? 'Your email app should open with this filled in.' : 'Opens your email app, ready to send.'}
            </span>
          </div>
        </form>
      </div>
    </section>
  )
}
