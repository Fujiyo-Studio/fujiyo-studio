import { useEffect } from 'react'
import { reducedMotion } from '../ascii/engine'

const TARGETS = [
  '.shead',
  '.manifesto .big',
  '.trio > div',
  '.ridge',
  '.skill',
  '.stack',
  '.stats > div',
  '.sheet > div',
  '.qa',
  '.contact > *',
  '.foot-word',
  '.foot-cols > *',
].join(',')

/** Fade content in as it scrolls into view, staggering siblings. Content is only hidden once JS runs. */
export function useReveal() {
  useEffect(() => {
    if (reducedMotion()) return
    const els = [...document.querySelectorAll<HTMLElement>(TARGETS)]
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          const el = e.target as HTMLElement
          el.classList.add('in')
          io.unobserve(el)
          el.addEventListener('transitionend', () => (el.style.transitionDelay = ''), { once: true })
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    els.forEach((el) => {
      const sibs = el.parentElement ? [...el.parentElement.children].filter((c) => c.matches(TARGETS)) : []
      const k = Math.max(0, sibs.indexOf(el))
      if (k) el.style.transitionDelay = `${Math.min(k, 5) * 70}ms`
      // anything already on screen stays visible
      if (el.getBoundingClientRect().top < innerHeight) return
      el.classList.add('reveal')
      io.observe(el)
    })
    return () => io.disconnect()
  }, [])
}
