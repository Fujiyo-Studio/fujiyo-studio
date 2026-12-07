import { Analytics } from '@vercel/analytics/react'
import { MarkSprite } from './components/Mark'
import { Contact } from './sections/Contact'
import { Faq } from './sections/Faq'
import { Footer } from './sections/Footer'
import { Hero } from './sections/Hero'
import { Manifesto } from './sections/Manifesto'
import { Process } from './sections/Process'
import { SiteBar } from './sections/SiteBar'
import { Skills } from './sections/Skills'
import { Specs } from './sections/Specs'
import { useReveal } from './hooks/useReveal'

export default function App() {
  useReveal()
  return (
    <>
      <MarkSprite />
      <SiteBar />
      <Hero />
      <main>
        <Manifesto />
        <Process />
        <Skills />
        <Specs />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <Analytics />
    </>
  )
}
