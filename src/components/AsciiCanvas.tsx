import { useEffect, useRef } from 'react'
import { Field, fontsReady, register, type FontSize, type Subject } from '../ascii/engine'

interface Props {
  subject: Subject
  fontSize: FontSize
  accent?: boolean
  paused?: boolean
  label: string
  className?: string
  onField?: (f: Field | null) => void
}

/** A canvas that draws a Subject in glyphs, driven by the shared ticker. */
export function AsciiCanvas({ subject, fontSize, accent = true, paused = false, label, className, onField }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const field = useRef<Field | null>(null)

  useEffect(() => {
    let off: (() => void) | undefined
    let alive = true
    fontsReady.then(() => {
      if (!alive || !ref.current) return
      const f = new Field(ref.current, subject, fontSize)
      f.acc = accent
      f.paused = paused
      field.current = f
      off = register(f)
      onField?.(f)
    })
    return () => {
      alive = false
      off?.()
      field.current = null
      onField?.(null)
    }
    // the field is created once; props below are pushed into it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const f = field.current
    if (!f) return
    f.s = subject
    f.fs = fontSize
    f.size()
    f.draw(f.t)
  }, [subject, fontSize])

  useEffect(() => {
    const f = field.current
    if (!f) return
    f.acc = accent
    f.paused = paused
    f.draw(f.t)
  }, [accent, paused])

  return <canvas ref={ref} className={className} aria-label={label} role="img" />
}
