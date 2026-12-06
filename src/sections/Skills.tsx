import { useMemo, useRef, useState } from 'react'
import { AsciiCanvas } from '../components/AsciiCanvas'
import { SectionHead } from '../components/SectionHead'
import { skillSubject } from '../ascii/patterns'
import { SKILLS, STACK, type Skill } from '../content'

// touch screens have no hover, so their patterns stay lit
const noHover = typeof matchMedia !== 'undefined' && matchMedia('(hover: none)').matches

function SkillCard({ skill, i }: { skill: Skill; i: number }) {
  const subject = useMemo(() => skillSubject(skill.pattern), [skill.pattern])
  const [hot, setHot] = useState(false)
  return (
    <article
      className={hot ? 'skill hot' : 'skill'}
      onMouseEnter={() => setHot(true)}
      onMouseLeave={() => setHot(false)}
    >
      <div className="skill-fig">
        <AsciiCanvas subject={subject} fontSize={10} accent={hot || noHover} label={`${skill.title} pattern`} />
      </div>
      <div className="skill-body">
        <p className="mono idx">{String(i + 1).padStart(2, '0')}</p>
        <h3>{skill.title}</h3>
        <p>{skill.body}</p>
        <ul className="tags mono">
          {skill.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
    </article>
  )
}

export function Skills() {
  const track = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  // on phones the cards are a swipeable row; track which one is in view
  const onScroll = () => {
    const el = track.current
    const card = el?.firstElementChild as HTMLElement | null
    if (!el || !card) return
    const step = card.offsetWidth + parseFloat(getComputedStyle(el).columnGap || '0')
    setAt(Math.min(SKILLS.length - 1, Math.round(el.scrollLeft / step)))
  }
  return (
    <section className="band alt" id="skills">
      <div className="wrap">
        <SectionHead
          index="02"
          label="Skills"
          title="Six things we do well, under one roof."
          lede="Design and code from the same team means the idea survives all the way to the browser."
        />
        <div className="skills" ref={track} onScroll={onScroll}>
          {SKILLS.map((s, i) => (
            <SkillCard key={s.title} skill={s} i={i} />
          ))}
        </div>
        <div className="swipe mono" aria-hidden="true">
          <span>{String(at + 1).padStart(2, '0')} / {String(SKILLS.length).padStart(2, '0')}</span>
          <i>
            <b style={{ width: `${((at + 1) / SKILLS.length) * 100}%` }} />
          </i>
          <span>Swipe</span>
        </div>
        <div className="stack mono" aria-label="Tools we use">
          <span className="prompt">$ fujiyo --stack</span>
          <span className="list">
            [{' '}
            {STACK.map((t, i) => (
              <span key={t}>
                {t}
                {i < STACK.length - 1 ? ', ' : ''}
              </span>
            ))}{' '}
            ]
          </span>
          <span className="blink" aria-hidden="true" />
        </div>
      </div>
    </section>
  )
}
