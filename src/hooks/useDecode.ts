import { useCallback, useRef, useState } from 'react'
import { reducedMotion } from '../ascii/engine'

const G = '.:;=+*/<>{}#@'

/** Text that resolves from glyphs on hover and focus (420 ms). */
export function useDecode(text: string) {
  const [shown, setShown] = useState(text)
  const running = useRef(false)
  const run = useCallback(() => {
    if (running.current || reducedMotion()) return
    running.current = true
    const n = 14
    let f = 0
    const step = () => {
      f++
      const p = (f / n) * text.length
      setShown([...text].map((c, k) => (c === ' ' ? ' ' : k < p ? c : G[(Math.random() * G.length) | 0])).join(''))
      if (f < n) setTimeout(step, 30)
      else {
        setShown(text)
        running.current = false
      }
    }
    step()
  }, [text])
  return { shown, handlers: { onMouseEnter: run, onFocus: run } }
}
