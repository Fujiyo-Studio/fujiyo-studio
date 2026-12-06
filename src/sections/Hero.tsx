import { useEffect, useRef } from 'react'
import { AsciiCanvas } from '../components/AsciiCanvas'
import { COORDS, ClockText } from '../components/Clock'
import { DecodeLink } from '../components/DecodeLink'
import { Mark } from '../components/Mark'
import { NAV } from '../content'
import { mountain, reducedMotion, type Field } from '../ascii/engine'

const heroFont = (w: number) => (w < 520 ? 8 : w < 900 ? 10 : 11.5)

export function Hero() {
  const subject = useRef(mountain()).current
  const field = useRef<Field | null>(null)
  const dragX = useRef<number | null>(null)

  // light follows the pointer anywhere on the page
  useEffect(() => {
    const move = (e: PointerEvent) => {
      subject.tx = (e.clientX / innerWidth) * 2 - 1
      subject.ty = (e.clientY / innerHeight) * 2 - 1
    }
    addEventListener('pointermove', move, { passive: true })
    return () => removeEventListener('pointermove', move)
  }, [subject])

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragX.current = e.clientX
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragX.current === null) return
    subject.drag -= (e.clientX - dragX.current) * 0.008
    dragX.current = e.clientX
    if (reducedMotion() && field.current) field.current.draw(field.current.t)
  }
  const onUp = () => {
    dragX.current = null
  }

  return (
    <header className="hero" id="hero">
      <nav className="nav" aria-label="Main">
        <a href="#hero" aria-label="Fujiyo Studio home">
          <Mark />
        </a>
        {NAV.map(([id, label]) => (
          <DecodeLink key={id} href={`#${id}`}>
            {label}
          </DecodeLink>
        ))}
        <a className="cta" href="#contact">
          Start a project
        </a>
      </nav>
      <p className="intro">
        An independent studio that designs and builds websites as one piece, from first sketch to launch.{' '}
        <a href="#process">See how we work</a>
      </p>
      <div className="fig" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <AsciiCanvas
          subject={subject}
          fontSize={heroFont}
          label="Animated ASCII drawing of Mount Fuji at night, with wisteria-blue snow"
          onField={(f) => (field.current = f)}
        />
      </div>
      <div className="word" aria-label="Fujiyo Studio">
        <b>FUJIYO</b>
        <div className="st">
          <b>STUDIO</b>
          <div className="clock mono">
            <div><ClockText /></div>
            <span>{COORDS}</span>
          </div>
        </div>
      </div>
      <p className="hint">Drag to turn the mountain.</p>
    </header>
  )
}
