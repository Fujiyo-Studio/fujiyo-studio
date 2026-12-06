import { COORDS, ClockText } from '../components/Clock'
import { Mark } from '../components/Mark'
import { CONTACT_EMAIL, NAV } from '../content'

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-word" aria-label="Fujiyo Studio">
          <b>FUJIYO</b>
          <b>STUDIO</b>
        </div>
        <div className="foot-cols">
          <div>
            <Mark />
            <p className="small">Websites designed and built as one piece.</p>
          </div>
          <nav aria-label="Footer">
            {NAV.map(([id, label]) => (
              <a key={id} href={`#${id}`}>
                {label}
              </a>
            ))}
            <a href="#contact">Contact</a>
          </nav>
          <div className="mono small">
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            <br />
            <ClockText />
            <br />
            {COORDS}
          </div>
        </div>
        <div className="foot-base small">
          <span>© {new Date().getFullYear()} Fujiyo Studio</span>
          <a href="#hero">Back to the summit ↑</a>
        </div>
      </div>
    </footer>
  )
}
