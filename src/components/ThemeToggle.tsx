import { useState } from 'react'
import { flushSync } from 'react-dom'
import { reducedMotion } from '../ascii/engine'

type Theme = 'system' | 'light' | 'dark'
const ORDER: Theme[] = ['system', 'light', 'dark']
const LABEL: Record<Theme, string> = { system: 'Auto', light: 'Day', dark: 'Night' }
const KEY = 'fujiyo-theme'

/* index.html applies the saved theme before first paint, so there is no flash. */
const applyTheme = (t: Theme) => {
  const el = document.documentElement
  if (t === 'system') el.removeAttribute('data-theme')
  else el.setAttribute('data-theme', t)
  localStorage.setItem(KEY, t)
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem(KEY) as Theme) || 'system')
  const next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length]
  const change = () => {
    const go = () =>
      flushSync(() => {
        applyTheme(next)
        setTheme(next)
      })
    // crossfade the whole page between themes where the browser supports it
    if (document.startViewTransition && !reducedMotion()) document.startViewTransition(go)
    else go()
  }
  return (
    <button className="theme" onClick={change} aria-label={`Theme: ${LABEL[theme]}. Switch to ${LABEL[next]}`}>
      <span className="theme-dot" data-t={theme} aria-hidden="true" />
      {LABEL[theme]}
    </button>
  )
}
