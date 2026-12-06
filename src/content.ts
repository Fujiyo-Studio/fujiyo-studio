/* All site copy lives here, so it can be edited without touching layout.
   Numbers, prices and contact details marked PLACEHOLDER need real values before launch. */

export const CONTACT_EMAIL = 'hello@fujiyo.studio' // PLACEHOLDER until the domain is set

export const NAV = [
  ['process', 'Process'],
  ['skills', 'Skills'],
  ['specs', 'Specs'],
  ['faq', 'FAQ'],
] as const

/** The ascent: each step of a project is a station on the way up. Altitudes are Fuji's real 3,776 m. */
export interface Step {
  n: string
  name: string
  alt: number
  title: string
  body: string
  out: string[]
}

export const SUMMIT = 3776

export const STEPS: Step[] = [
  {
    n: '01',
    name: 'Base',
    alt: 0,
    title: 'Listen',
    body: 'A call, then a short questionnaire. We learn who the site is for, what it has to do, and what you already have, so nothing gets designed on a guess.',
    out: ['One-page brief', 'Fixed quote', 'Start date'],
  },
  {
    n: '02',
    name: 'Station 1',
    alt: 1000,
    title: 'Map',
    body: 'We lay out every page and what goes on it. Wireframes are built in the browser, not drawn, so you can click through the structure before anything is styled.',
    out: ['Sitemap', 'Content plan', 'Clickable wireframes'],
  },
  {
    n: '03',
    name: 'Station 2',
    alt: 2200,
    title: 'Design',
    body: 'A visual direction, then the key pages designed in full. You review a live prototype on your own phone, not a slideshow of screenshots.',
    out: ['Visual direction', 'Key pages designed', 'Live prototype'],
  },
  {
    n: '04',
    name: 'Station 3',
    alt: 3100,
    title: 'Build',
    body: 'The same team that designed it builds it, by hand, from a small component system made for your site. Speed, accessibility and automated tests run every week, not on the last day.',
    out: ['Hand-built front end', 'Component system', 'Weekly preview link'],
  },
  {
    n: '05',
    name: 'Summit',
    alt: SUMMIT,
    title: 'Launch',
    body: 'Domain, analytics, redirects and a final audit. Then a recorded walkthrough, so you can run the site without us. You own everything: code, content and accounts.',
    out: ['Launch', 'Walkthrough video', 'Full handover'],
  },
]

export type Pattern = 'seal' | 'grid' | 'rain' | 'wave' | 'type' | 'gauge'

export interface Skill {
  pattern: Pattern
  title: string
  body: string
  tags: string[]
}

export const SKILLS: Skill[] = [
  {
    pattern: 'grid',
    title: 'Interface design',
    body: 'Human-centred layouts that read fast on any screen. Designed in Figma, then proven in the browser before anything is final.',
    tags: ['UX', 'UI', 'Figma', 'Prototypes'],
  },
  {
    pattern: 'seal',
    title: 'Design systems',
    body: 'Reusable component libraries that keep every new page on-brand. The last one we built cut UI development time by about 40%.',
    tags: ['Component libraries', 'Storybook', 'Tokens', 'Docs'],
  },
  {
    pattern: 'rain',
    title: 'Front-end engineering',
    body: 'Hand-written, typed, component-based code. No page builders and no bloated themes, so the site stays fast and easy to change.',
    tags: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS'],
  },
  {
    pattern: 'wave',
    title: 'Apps & integrations',
    body: 'When a site needs more: a cross-platform mobile app beside it, or live data from the tools you already use.',
    tags: ['React Native', 'Expo', 'REST APIs', 'Supabase'],
  },
  {
    pattern: 'type',
    title: 'Testing & reliability',
    body: 'Automated tests catch regressions before your visitors do, so an update never quietly breaks what already worked.',
    tags: ['Playwright', 'Automated tests', 'QA', 'Release checks'],
  },
  {
    pattern: 'gauge',
    title: 'Speed, SEO & access',
    body: 'Fast pages, clean markup and WCAG AA by default. On a recent medical-centre rebuild, that meant quicker loads, better search visibility and more conversions.',
    tags: ['Core Web Vitals', 'Technical SEO', 'WCAG', 'Responsive'],
  },
]

export const STACK = ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'React Native', 'Expo', 'Storybook', 'Playwright', 'Figma', 'Supabase', 'Firebase', 'Vite']

export const SPECS: [string, string, string][] = [
  ['1', 'team', 'designs and builds your site, start to finish'],
  ['4+', 'years', 'shipping production React for enterprise and consumer products'],
  ['40%', 'faster', 'UI development from a reusable component library we built'],
  ['AA', 'WCAG', 'accessibility, checked by hand, not just by a scanner'],
]

export const SHEET: [string, string][] = [
  ['Projects at a time', 'Three, at most'],
  ['Design rounds included', 'Two per page'], // PLACEHOLDER: confirm
  ['Who owns the code', 'You do'],
  ['Support after launch', '30 days, included'], // PLACEHOLDER: confirm
  ['Response time', 'Same working day'],
]

export const FAQ: [string, string][] = [
  [
    'How much does a site cost?',
    'Most sites land between two price points, set by page count. You get a fixed quote after the first call, before any work starts.', // PLACEHOLDER: add real figures
  ],
  [
    'What do you need from us?',
    'A point of contact, an hour a week for reviews, and your content. If the content isn’t ready, we can write or edit it with you.',
  ],
  [
    'Can we edit the site ourselves?',
    'If you’d like to, yes. We can set the site up with a CMS, so you can edit text, images, pages and posts yourself with live previews, and the walkthrough video covers the rest. If you’d rather not, we can handle updates for you.',
  ],
  [
    'Do you work with an existing brand?',
    'Often. We work inside your guidelines and turn them into a component system, so every new page stays consistent long after launch.',
  ],
  [
    'Can you build an app too?',
    'Yes. We build cross-platform mobile apps in React Native and Expo, and can share design and code with your site, so the two feel like one product.',
  ],
  [
    'What happens after launch?',
    'Thirty days of fixes are included. After that, there’s an optional monthly care plan for updates, or you take it from there. Nothing is locked in.',
  ],
]

export const PROJECT_TYPES = ['New website', 'Redesign', 'Website + app', 'Not sure yet']
export const TIMELINES = ['As soon as possible', 'In 1–3 months', 'In 3–6 months', 'Just exploring']
