import { useState } from 'react'
import { SectionHead } from '../components/SectionHead'
import { FAQ } from '../content'

/** One answer open at a time; panels ease open with a grid-rows transition. */
export function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <section className="band alt" id="faq">
      <div className="wrap faq-wrap">
        <SectionHead index="04" label="FAQ" title="Before you ask." lede="The questions we hear on almost every first call." />
        <div className="faq">
          {FAQ.map(([q, a], i) => {
            const on = open === i
            return (
              <div key={q} className={on ? 'qa on' : 'qa'}>
                <h3>
                  <button
                    id={`faq-q${i}`}
                    aria-expanded={on}
                    aria-controls={`faq-a${i}`}
                    onClick={() => setOpen(on ? null : i)}
                  >
                    <span className="mono q">Q{i + 1}</span>
                    <span className="qt">{q}</span>
                    <span className="tog" aria-hidden="true" />
                  </button>
                </h3>
                <div className="qa-a" id={`faq-a${i}`} role="region" aria-labelledby={`faq-q${i}`} inert={!on}>
                  <div>
                    <p>{a}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
