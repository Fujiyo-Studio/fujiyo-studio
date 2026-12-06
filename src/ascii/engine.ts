/* ASCII figure engine.
   Every glyph is computed each frame from a real 3D height field (the mountain),
   or from the mark / wordmark geometry. A cell value >= 100 means "accent" (wisteria). */

export const RAMP = ' .·:;=+*/<>{}#@'
export const RL = RAMP.length
export const ACCENT = 100

export const reducedMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

export interface FieldGeom {
  cw: number
  ch: number
}

export interface Subject {
  begin(t: number, cols: number, rows: number, aspect: number, f: FieldGeom): void
  cell(i: number, j: number): number
}

export const hash = (a: number, b: number, c: number) => {
  const h = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453
  return h - Math.floor(h)
}

type V3 = [number, number, number]
const nrm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2])
  return [v[0] / l, v[1] / l, v[2] / l]
}

/* ---------- height field of the mountain (built once) ---------- */
const N = 160
const HM = new Float32Array(N * N)
const NX = new Float32Array(N * N)
const NY = new Float32Array(N * N)
const NZ = new Float32Array(N * N)
const SN = new Uint8Array(N * N)
const R0 = 1.85
const TOP = Math.pow(1 - 0.17 / R0, 1.7)

function hgt(x: number, z: number) {
  const r = Math.hypot(x, z)
  if (r >= R0) return 0
  const a = Math.atan2(z, x)
  let h = Math.pow(1 - r / R0, 1.7)
  if (h > TOP) h = TOP - (h - TOP) * 0.6
  h *= 1.3
  h *= 1 - 0.08 * (0.5 + 0.5 * Math.sin(a * 13 + 2.2 * Math.sin(a * 3))) * Math.min(1, r * 1.4)
  return h
}

for (let j = 0; j < N; j++)
  for (let i = 0; i < N; i++) {
    const x = (i / (N - 1)) * 4 - 2
    const z = (j / (N - 1)) * 4 - 2
    const k = j * N + i
    const e = 0.02
    const h = hgt(x, z)
    HM[k] = h
    const hx = (hgt(x + e, z) - hgt(x - e, z)) / (2 * e)
    const hz = (hgt(x, z + e) - hgt(x, z - e)) / (2 * e)
    const l = Math.hypot(hx, 1, hz)
    NX[k] = -hx / l
    NY[k] = 1 / l
    NZ[k] = -hz / l
    const a = Math.atan2(z, x)
    SN[k] = h > 0.74 + 0.05 * Math.sin(a * 9) + 0.025 * Math.sin(a * 23) ? 1 : 0
  }

const idx = (x: number, z: number) => {
  const i = Math.round(((x + 2) / 4) * (N - 1))
  const j = Math.round(((z + 2) / 4) * (N - 1))
  return i < 0 || j < 0 || i >= N || j >= N ? -1 : j * N + i
}
const hs = (x: number, z: number) => {
  const k = idx(x, z)
  return k < 0 ? 0 : HM[k]
}

/* ---------- subjects ---------- */

export interface MountainSubject extends Subject {
  /** horizontal drag offset in radians */
  drag: number
  /** pointer target, -1..1 */
  tx: number
  ty: number
}

export function mountain(): MountainSubject {
  let lx = 0.2,
    ly = 0
  let o: V3, F: V3, Rt: V3, U: V3, L: V3
  const tan = 0.42
  let sux = 0,
    suy = 0,
    va = 1,
    m = 1,
    tt = 0,
    C = 1,
    R = 1,
    lift = 0

  const S: MountainSubject = {
    drag: 0,
    tx: 0.2,
    ty: 0,
    begin(t, cols, rows, asp) {
      tt = t
      lx += (S.tx - lx) * 0.08
      ly += (S.ty - ly) * 0.08
      const a = 0.6 + (t * Math.PI * 2) / 90 + S.drag
      const D = 3.7
      o = [D * Math.sin(a), 0.8, D * Math.cos(a)]
      F = nrm([-o[0], 0.42 - o[1], -o[2]])
      Rt = nrm([F[2], 0, -F[0]])
      Rt = [-Rt[0], 0, -Rt[2]]
      U = [Rt[1] * F[2] - Rt[2] * F[1], Rt[2] * F[0] - Rt[0] * F[2], Rt[0] * F[1] - Rt[1] * F[0]]
      if (U[1] < 0) U = U.map((v) => -v) as V3
      const lX = 1.1 + lx * 0.9,
        lY = 0.55 - ly * 0.4
      L = nrm([
        Rt[0] * lX + U[0] * lY - F[0] * 0.55,
        Rt[1] * lX + U[1] * lY - F[1] * 0.55,
        Rt[2] * lX + U[2] * lY - F[2] * 0.55,
      ])
      va = (cols / rows) * asp
      // portrait: zoom in a little and drop the mountain so its base meets the wordmark
      const portrait = va < 1
      m = Math.min(1, va / (portrait ? 0.66 : 1.05))
      // bottom edge of the view sits at sy -0.55, so the base runs under the wordmark
      lift = portrait ? Math.max(0, 1 / m - 0.55) : 0
      C = cols
      R = rows
      const pv: V3 = [-o[0], 1.1 * TOP * 1.3 - o[1], -o[2]]
      const fz = pv[0] * F[0] + pv[1] * F[1] + pv[2] * F[2]
      sux = (pv[0] * Rt[0] + pv[2] * Rt[2]) / fz / tan
      suy = (pv[0] * U[0] + pv[1] * U[1] + pv[2] * U[2]) / fz / tan + 0.12
    },
    cell(i, j) {
      const sx = (((i + 0.5) / C) * 2 - 1) * (va / m)
      const sy = (1 - ((j + 0.5) / R) * 2) / m + lift
      const px = sx * tan,
        py = sy * tan
      const d = nrm([
        F[0] + Rt[0] * px + U[0] * py,
        F[1] + Rt[1] * px + U[1] * py,
        F[2] + Rt[2] * px + U[2] * py,
      ])
      let t = 1.6,
        hit = -1
      for (let s = 0; s < 90 && t < 7; s++) {
        const x = o[0] + d[0] * t,
          y = o[1] + d[1] * t,
          z = o[2] + d[2] * t
        if (y < 0) break
        const h = hs(x, z),
          g = y - h
        if (g < 0.004) {
          if (h > 0.02) hit = idx(x, z)
          break
        }
        t += Math.max(0.012, g * 0.45)
      }
      if (hit >= 0) {
        const l = Math.max(0, NX[hit] * L[0] + NY[hit] * L[1] + NZ[hit] * L[2])
        const v = Math.min(RL - 1, 1 + Math.round((0.04 + 0.96 * l * l) * (RL - 2)))
        return SN[hit] ? v + ACCENT : v
      }
      // the summit sun: rings drifting outward
      const dd = Math.hypot(sx - sux, sy - suy)
      if (dd < 0.3) {
        if (dd > 0.285) return 3
        const b = (((dd * 9 - tt * 0.35) % 1) + 1) % 1
        return b < 0.3 ? 2 : b < 0.42 && (i + j) % 2 ? 1 : 0
      }
      return 0
    },
  }
  return S
}

export function markSubject(): Subject {
  const RM = reducedMotion()
  let x0 = 0,
    y0 = 0,
    mm = 1,
    tt = 0,
    cw = 1,
    ch = 1
  const S: Subject = {
    begin(t, cols, rows, _asp, f) {
      tt = t
      cw = f.cw
      ch = f.ch
      const W = cols * cw,
        H = rows * ch
      mm = Math.min(W, H) * 0.9
      x0 = (W - mm) / 2
      y0 = (H - mm) / 2
    },
    cell(i, j) {
      const X = (((i + 0.5) * cw - x0) / mm) * 100
      const Y = (((j + 0.5) * ch - y0) / mm) * 100
      if (X < 0 || Y < 0 || X > 100 || Y > 100) return 0
      const qx = Math.max(0, Math.abs(X - 50) - 30),
        qy = Math.max(0, Math.abs(Y - 50) - 30)
      if (Math.hypot(qx, qy) > 20) return 0
      const inb = (bx: number, by: number, w: number, h: number) =>
        X >= bx && X < bx + w && Y >= by && Y < by + h
      if (inb(16, 16, 68, 13) || inb(16, 16, 13, 68) || inb(16, 44, 42, 13)) return 0
      if (inb(58, 71, 26, 13)) {
        const on = RM || tt % 1.06 < 0.53
        return on ? RL - 2 + Math.round(hash(i, j, 0)) + ACCENT : 0
      }
      const cd = Math.hypot(X - 71, Y - 77.5)
      const w = 0.5 + 0.5 * Math.sin(cd * 0.22 - tt * 2.4)
      const v = 2 + Math.round(w * (RL - 6))
      return w > 0.94 ? v + ACCENT : v
    },
  }
  return S
}

export function nameSubject(): Subject {
  let oc: HTMLCanvasElement | null = null
  let key = ''
  let tt = 0
  let A: Uint8ClampedArray = new Uint8ClampedArray(0)
  let cols = 1
  return {
    begin(t, c, r, _asp, f) {
      tt = t
      cols = c
      const k = c + 'x' + r
      if (k === key) return
      key = k
      oc = oc || document.createElement('canvas')
      oc.width = c
      oc.height = r
      const ox = oc.getContext('2d', { willReadFrequently: true })!
      ox.setTransform(1 / f.cw, 0, 0, 1 / f.ch, 0, 0)
      const W = c * f.cw,
        H = r * f.ch
      ox.clearRect(0, 0, W, H)
      let fs = H * 0.5
      ox.font = `900 ${fs}px Archivo, Arial, sans-serif`
      let w = ox.measureText('FUJIYO').width
      if (w > W * 0.88) {
        fs *= (W * 0.88) / w
        ox.font = `900 ${fs}px Archivo, Arial, sans-serif`
        w = ox.measureText('FUJIYO').width
      }
      ox.fillStyle = '#000'
      ox.textBaseline = 'middle'
      ox.fillText('FUJIYO', (W - w) / 2, H * 0.42)
      ox.font = `900 ${fs * 0.5}px Archivo, Arial, sans-serif`
      ox.fillText('STUDIO', (W - w) / 2, H * 0.42 + fs * 0.62)
      A = ox.getImageData(0, 0, c, r).data
    },
    cell(i, j) {
      const a = A[(j * cols + i) * 4 + 3] / 255
      if (a < 0.15) return 0
      const w = 0.5 + 0.5 * Math.sin(i * 0.18 + j * 0.35 - tt * 2.6)
      const v = Math.max(1, Math.round(a * (3 + w * (RL - 4))))
      return w > 0.9 && a > 0.6 ? Math.min(RL - 1, v) + ACCENT : Math.min(RL - 1, v)
    },
  }
}

/* ---------- colours, resolved from CSS (light-dark() aware) ---------- */
const colours = { glyph: '#a6a6a6', wis: '#7c7ff2' }
let probes: { g: HTMLSpanElement; w: HTMLSpanElement } | null = null
export function readColours() {
  if (typeof document === 'undefined') return
  if (!probes) {
    const mk = (c: string) => {
      const s = document.createElement('span')
      s.style.cssText = `color:var(${c});display:none`
      document.body.appendChild(s)
      return s
    }
    probes = { g: mk('--glyph'), w: mk('--wis') }
  }
  colours.glyph = getComputedStyle(probes.g).color
  colours.wis = getComputedStyle(probes.w).color
}

/* ---------- a canvas that renders a subject as glyphs ---------- */
export type FontSize = number | ((width: number) => number)

export class Field implements FieldGeom {
  cv: HTMLCanvasElement
  s: Subject
  fs: FontSize
  acc = true
  vis = true
  paused = false
  /** override the theme glyph colours, e.g. for a band that is always night */
  colours: { glyph: string; wis: string } | null = null
  t = 0
  lines: string[] = []
  ctx: CanvasRenderingContext2D
  W = 0
  H = 0
  cw = 1
  ch = 1
  cols = 0
  rows = 0
  private ro: ResizeObserver
  private io: IntersectionObserver
  private RM = reducedMotion()

  constructor(cv: HTMLCanvasElement, s: Subject, fs: FontSize) {
    this.cv = cv
    this.s = s
    this.fs = fs
    this.ctx = cv.getContext('2d')!
    this.ro = new ResizeObserver(() => {
      this.size()
      this.draw(this.t)
    })
    this.ro.observe(cv)
    this.io = new IntersectionObserver((e) => {
      this.vis = e[0].isIntersecting
    })
    this.io.observe(cv)
  }

  destroy() {
    this.ro.disconnect()
    this.io.disconnect()
  }

  size() {
    const c = this.cv,
      d = Math.min(2, devicePixelRatio || 1)
    this.W = c.clientWidth
    this.H = c.clientHeight
    c.width = this.W * d
    c.height = this.H * d
    const x = this.ctx
    x.setTransform(d, 0, 0, d, 0, 0)
    const fs = typeof this.fs === 'function' ? this.fs(this.W) : this.fs
    x.font = `${fs}px "IBM Plex Mono", ui-monospace, monospace`
    x.textBaseline = 'top'
    this.cw = x.measureText('M').width
    this.ch = fs * 1.18
    this.cols = Math.max(1, Math.floor(this.W / this.cw))
    this.rows = Math.max(1, Math.floor(this.H / this.ch))
  }

  draw(t: number) {
    if (!this.cols) return
    this.t = t
    const { ctx, cols, rows, cw, ch, s } = this
    ctx.clearRect(0, 0, this.W, this.H)
    s.begin(t, cols, rows, cw / ch, this)
    const ox = (this.W - cols * cw) / 2,
      fr = Math.floor(t * 8)
    for (let j = 0; j < rows; j++) {
      let g = '',
        a = '',
        line = ''
      for (let i = 0; i < cols; i++) {
        let v = s.cell(i, j)
        const ac = v >= ACCENT
        v %= ACCENT
        // heat-haze flicker
        if (v > 0 && !this.RM && hash(i, j, fr) < 0.015)
          v = Math.max(1, Math.min(RL - 1, v + (hash(j, i, fr) < 0.5 ? -1 : 1)))
        const c = RAMP[v]
        line += c
        if (ac && this.acc) {
          g += ' '
          a += c
        } else {
          g += c
          a += ' '
        }
      }
      this.lines[j] = line
      const col = this.colours ?? colours
      ctx.fillStyle = col.glyph
      ctx.fillText(g, ox, j * ch)
      if (a.trim()) {
        ctx.fillStyle = col.wis
        ctx.fillText(a, ox, j * ch)
      }
    }
  }
}

/* ---------- one shared ~30fps ticker for every live field ---------- */
const fields = new Set<Field>()
let running = false
let frame = 0

export const fontsReady: Promise<unknown> =
  typeof document !== 'undefined' && document.fonts ? document.fonts.ready : Promise.resolve()

function startTicker() {
  if (running) return
  running = true
  readColours()
  const redrawAll = () => {
    readColours()
    fields.forEach((f) => f.draw(f.t))
  }
  new MutationObserver(redrawAll).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  })
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redrawAll)
  if (reducedMotion()) return
  let last = -1
  const base = performance.now()
  const loop = (ts: number) => {
    requestAnimationFrame(loop)
    if (ts - last < 33) return
    last = ts
    if (++frame % 60 === 0) readColours()
    const t = (ts - base) / 1000 + 20
    for (const f of fields) if (f.vis && !f.paused) f.draw(t)
  }
  requestAnimationFrame(loop)
}

export function register(f: Field) {
  startTicker()
  readColours()
  fields.add(f)
  f.size()
  f.draw(20)
  return () => {
    fields.delete(f)
    f.destroy()
  }
}

/** Render a still frame of a subject as HTML (accent glyphs wrapped in <i>). */
export function stillFrame(s: Subject, cols: number, rows: number, t = 28): string {
  s.begin(t, cols, rows, 0.51, { cw: 6, ch: 11.8 })
  let html = ''
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const v = s.cell(i, j)
      const c = RAMP[v % ACCENT]
      html += v >= ACCENT ? `<i>${c}</i>` : c
    }
    html += '\n'
  }
  return html
}
