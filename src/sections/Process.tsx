import { useEffect, useMemo, useRef, useState } from 'react'
import { AsciiCanvas } from '../components/AsciiCanvas'
import { DecodeText } from '../components/DecodeLink'
import { SectionHead } from '../components/SectionHead'
import { ridge } from '../ascii/patterns'
import { STEPS, SUMMIT } from '../content'

const font = (w: number) => (w < 520 ? 8 : w < 900 ? 9 : 10.5)
const fmt = (n: number) => n.toLocaleString('en-US')

export function Process() {
  const subject = useMemo(() => ridge(STEPS.map((s) => s.alt / SUMMIT)), [])
  const [active, setActive] = useState(0)
  const refs = useRef<(HTMLLIElement | null)[]>([])

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i))
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    refs.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    subject.target = active
  }, [active, subject])

  const s = STEPS[active]
  return (
    <section className="band" id="process">
      <div className="wrap">
        <SectionHead
          index="01"
          label="Process"
          title="Every site is a climb. Here’s the route."
          lede="Five stations from first call to launch. You always know which one we’re at, and what you’ll see next."
        />
        <div className="ascent">
          <div className="ridge">
            <div className="ridge-fig">
              <AsciiCanvas subject={subject} fontSize={font} label="Fuji in profile, with a trail and a climber marking the current step" />
            </div>
            <div className="readout mono">
              <span>
                STATION <DecodeText text={`${s.n} / 0${STEPS.length}`} />
              </span>
              <span>
                ALT <DecodeText text={`${fmt(s.alt)} m`} />
              </span>
            </div>
            <div className="alt-bar" aria-hidden="true">
              <i style={{ width: `${(s.alt / SUMMIT) * 100}%` }} />
            </div>
          </div>
          <ol className="steps">
            {STEPS.map((st, i) => (
              <li
                key={st.n}
                data-i={i}
                ref={(el) => {
                  refs.current[i] = el
                }}
                className={i === active ? 'on' : i < active ? 'past' : undefined}
              >
                <div className="st-meta mono">
                  <span>{st.n}</span>
                  <span>{st.name}</span>
                  <span>{fmt(st.alt)} m</span>
                </div>
                <h3>{st.title}</h3>
                <p>{st.body}</p>
                <ul className="out mono" aria-label="You get">
                  {st.out.map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
        <p className="after small">
          <span className="mono">↓ After the summit</span> Thirty days of fixes are included, then an optional monthly
          care plan. Or take it from there yourself: it’s your site.
        </p>
      </div>
    </section>
  )
}
