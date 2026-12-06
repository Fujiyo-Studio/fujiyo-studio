# Fujiyo Studio

Website for Fujiyo Studio, built with React, TypeScript and Vite. It comes from the Fujiyo Studio brand guide: the live ASCII Mount Fuji, the seal mark, Archivo and IBM Plex Mono, and a wisteria accent.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + production build to dist/
```

## Layout

- `src/content.ts`: all site copy (process steps, skills, specs, FAQ, contact email). Lines marked `PLACEHOLDER` need real values before launch.
- `src/ascii/engine.ts`: the ASCII renderer. It holds the hero mountain, the `Field` canvas class and one shared ~30 fps ticker.
- `src/ascii/patterns.ts`: the climbing ridge (Process), one pattern per skill card, and the night sky (Contact).
- `src/sections/`: Hero, SiteBar (sticky nav), Manifesto, Process, Skills, Specs, Faq, Contact, Footer.
- `src/components/`: `Mark` (the seal), `AsciiCanvas`, `DecodeLink` / `DecodeText`, `Clock`, `ThemeToggle`, `SectionHead`.
- `src/styles/global.css`: design tokens (`--bg`, `--ink`, `--wis`, …), with `light-dark()` for the night theme.

The full brand guide stays in the original Claude artifact, "Fujiyo Studio Brand Seal".
