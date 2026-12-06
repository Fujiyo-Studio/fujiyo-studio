# Fujiyo Studio

The website for **Fujiyo Studio**, an independent studio that designs and builds websites as one piece, from first sketch to launch.

The site is its own proof of craft. Its centrepiece is Mount Fuji at night, drawn live in text characters: every glyph is computed each frame from a 3D height field and lit from the visitor's pointer.

Built with React 19, TypeScript and Vite. No UI framework, no CSS framework, and no runtime dependencies beyond React.

---

## Contents

- [Getting started](#getting-started)
- [What's on the page](#whats-on-the-page)
- [Project structure](#project-structure)
- [Editing content](#editing-content)
- [Design system](#design-system)
- [The ASCII engine](#the-ascii-engine)
- [Motion and accessibility](#motion-and-accessibility)
- [Responsive behaviour](#responsive-behaviour)
- [Deployment](#deployment)
- [Before launch](#before-launch)

---

## Getting started

Requires **Node.js 20 or later**.

```bash
npm install
npm run dev
```

The dev server runs at http://localhost:5173.

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Typecheck, then build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Typecheck only |

## What's on the page

The site is a single page, in this order:

| Section | Anchor | What it does |
| --- | --- | --- |
| **Hero** | `#hero` | The live ASCII Mount Fuji, which you can drag to turn. The wordmark sits over its base, with a live clock and Fuji's coordinates beside it. |
| **Sticky bar** | | Fades in once the hero scrolls away. Holds the nav (highlighting the section in view), the Auto / Day / Night theme switch and the call to action. |
| **00 The studio** | `#studio` | A short statement, signed with the seal, and three facts. |
| **01 Process** | `#process` | Five steps drawn as stations up Fuji's 3,776 m. A pinned ASCII ridge shows a climber that moves up the trail as you scroll. |
| **02 Skills** | `#skills` | Six cards, each with its own animated ASCII pattern, plus the tool stack. On phones the cards become a swipeable row. |
| **03 Spec sheet** | `#specs` | Four headline numbers and a short list of terms. |
| **04 FAQ** | `#faq` | An accordion with one answer open at a time. |
| **05 Contact** | `#contact` | Always in the night theme, over a twinkling star field. A terminal-style form composes an email to the studio. |
| **Footer** | | The large wordmark, links, contact details and the clock. |

## Project structure

```
src/
├── content.ts            All site copy: steps, skills, specs, FAQ, contact details
├── App.tsx               Page assembly and scroll reveals
├── main.tsx              Entry point
├── ascii/
│   ├── engine.ts         Glyph renderer: Field canvas class, shared ticker, hero mountain
│   └── patterns.ts       Process ridge, skill patterns, contact night sky
├── components/
│   ├── AsciiCanvas.tsx   A canvas that renders any ASCII subject
│   ├── Mark.tsx          The seal logo, as an SVG sprite
│   ├── Select.tsx        Accessible custom dropdown (contact timeline)
│   ├── ThemeToggle.tsx   Auto / Day / Night switch with a crossfade
│   ├── DecodeLink.tsx    Links and text that resolve from glyphs
│   ├── Clock.tsx         Live clock
│   └── SectionHead.tsx   Numbered section heading
├── hooks/
│   ├── useReveal.ts      Fade-in on scroll, staggered
│   ├── useActiveSection.ts  Which section is in view, for the nav
│   └── useDecode.ts      The glyph-decode text effect
├── sections/             One component per section of the page
└── styles/global.css     Design tokens and all styles
```

## Editing content

All copy lives in [`src/content.ts`](src/content.ts), so text can change without touching layout:

- `STEPS`: the five process stations (name, altitude, description, deliverables)
- `SKILLS`: the six skill cards. Each picks an ASCII pattern: `seal`, `grid`, `rain`, `wave`, `type` or `gauge`.
- `STACK`: the tool list
- `SPECS` and `SHEET`: the spec sheet
- `FAQ`: questions and answers
- `PROJECT_TYPES` and `TIMELINES`: the contact form choices
- `CONTACT_EMAIL`: where the contact form sends to

Add or remove entries freely. The layout adapts to the count.

## Design system

Defined as CSS custom properties at the top of [`src/styles/global.css`](src/styles/global.css). Every colour uses `light-dark()`, so the night theme comes for free.

| Token | Day | Night | Use |
| --- | --- | --- | --- |
| `--bg` | `#FFFFFF` | `#0C0C10` | Ground |
| `--ink` | `#0B0B0C` | `#F2F2F4` | Text, wordmark |
| `--stone` | `#6B6B6B` | `#9A9AA3` | Secondary text |
| `--glyph` | `#A6A6A6` | `#55555F` | ASCII glyphs only; never carries words |
| `--wis` | `#7C7FF2` | `#9EA1FF` | Wisteria accent: glyphs, cursors, marks |
| `--wisd` | `#4B4ED1` | `#B4B6FF` | Wisteria Deep: links, at readable contrast |

**Type:** Archivo (900 at 112% width for the wordmark, 800 for headings, 400 for body) and IBM Plex Mono wherever a machine is speaking: glyphs, labels, time and code. Both load from Google Fonts.

**The mark:** a rounded-square seal holding a grid-built F, whose missing bottom stroke is a blinking cursor. Use `<Mark />` anywhere. Its colour comes from `color`, and its ground from `--mk-bg`.

**Wisteria is rare on purpose.** It marks the one thing that matters in each view: the snow cap, the climber, the selected option, the cursor.

## The ASCII engine

Everything drawn in characters goes through [`src/ascii/engine.ts`](src/ascii/engine.ts).

- A **subject** is any object with `begin(t, cols, rows, aspect)` and `cell(i, j)`. `cell` returns an index into the glyph ramp ` .·:;=+*/<>{}#@`, or that index plus `100` to draw it in wisteria.
- A **`Field`** sizes a canvas to a grid of monospace cells and draws a subject into it, two text runs per row: grey and wisteria.
- One **shared ticker** drives every field at about 30 fps. Fields that are off-screen pause.
- The **hero mountain** is raymarched against a 160×160 height field, lit from the pointer, with snow by altitude and sun rings at the summit.

To add a new pattern, write a function that returns a `Subject` in [`src/ascii/patterns.ts`](src/ascii/patterns.ts), and render it with `<AsciiCanvas subject={...} fontSize={10} />`.

## Motion and accessibility

- Motion is calm by design: fades and gentle slides, never bounces. Most transitions run between 240 and 480 ms on one shared easing curve.
- **`prefers-reduced-motion` is honoured everywhere.** The figures hold a single frame, and the glyph decode, cursor blinks, scroll reveals and smooth scrolling all switch off.
- The FAQ, dropdown and nav use correct ARIA roles and states, and everything works by keyboard. The dropdown supports arrow keys, Home, End, Enter, Escape and type-to-jump.
- Visible focus rings on every interactive element, and tap targets of at least 40px on touch screens.
- The saved theme is applied before first paint, so there is no flash of the wrong theme.

## Responsive behaviour

Tested from a 344px foldable cover screen up to 2000px desktops:

- On phones, the hero fills exactly one screen. The mountain zooms and drops on portrait screens so its base sits behind the wordmark.
- The process ridge pins under the sticky bar, and the mountain keeps its proportions on wide, short panels.
- Skill cards become a swipeable row with a position counter. On touch screens their patterns stay lit, since there is no hover.
- The contact heading sizes to its own column, so it never overflows into the form.

## Deployment

`npm run build` outputs a static site to `dist/`. Any static host works, for example Vercel, Netlify, Cloudflare Pages or GitHub Pages. There is no server code.

## Before launch

Values in [`src/content.ts`](src/content.ts) marked `PLACEHOLDER` still need confirming:

- [ ] `CONTACT_EMAIL`, once the domain is set
- [ ] FAQ "How much does a site cost?": add the real price points
- [ ] Spec sheet: design rounds included
- [ ] Spec sheet: support after launch

The contact form opens the visitor's email app with the message filled in. To receive submissions directly instead, point the form's `submit` handler in [`src/sections/Contact.tsx`](src/sections/Contact.tsx) at a form service or an API route.
