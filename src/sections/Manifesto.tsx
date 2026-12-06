import { Mark } from '../components/Mark'

export function Manifesto() {
  return (
    <section className="band manifesto" id="studio" aria-label="About the studio">
      <div className="wrap">
        <p className="eyebrow mono">
          <span>00</span> The studio
        </p>
        <p className="big">
          Small on purpose. The team that <em>designs</em> your site is the team that <em>builds</em> it, so nothing
          gets lost in a handover, and nothing ships that we wouldn’t sign
          <Mark className="sig" />
        </p>
        <div className="trio">
          <div>
            <b className="mono">→ one</b>
            <span>point of contact, from the first call to launch day.</span>
          </div>
          <div>
            <b className="mono">→ three</b>
            <span>projects at a time, at most. You won’t wait in a queue.</span>
          </div>
          <div>
            <b className="mono">→ zero</b>
            <span>templates. Every site is drawn and coded for the people it serves.</span>
          </div>
        </div>
      </div>
    </section>
  )
}
