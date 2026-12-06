import { useEffect, useState } from 'react'
import { Mark } from '../components/Mark'
import { ThemeToggle } from '../components/ThemeToggle'
import { NAV } from '../content'
import { useActiveSection } from '../hooks/useActiveSection'

const IDS = ['studio', ...NAV.map(([id]) => id), 'contact']

/** Slim sticky bar that fades in once the hero has scrolled away. */
export function SiteBar() {
  const [shown, setShown] = useState(false)
  const active = useActiveSection(IDS)
  useEffect(() => {
    const hero = document.getElementById('hero')
    if (!hero) return
    const io = new IntersectionObserver(([e]) => setShown(!e.isIntersecting), { rootMargin: '-80px 0px 0px 0px' })
    io.observe(hero)
    return () => io.disconnect()
  }, [])
  return (
    <div className={shown ? 'bar on' : 'bar'} aria-hidden={!shown} inert={!shown}>
      <a href="#hero" className="bar-home" aria-label="Back to top">
        <Mark />
        <b>FUJIYO STUDIO</b>
      </a>
      <nav aria-label="Sections">
        {NAV.map(([id, label]) => (
          <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}>
            {label}
          </a>
        ))}
      </nav>
      <ThemeToggle />
      <a className="cta" href="#contact">
        Start a project
      </a>
    </div>
  )
}
