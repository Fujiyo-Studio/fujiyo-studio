/* More subjects for the glyph engine: the climbing ridge for the process section,
   one small pattern per skill, and the night sky behind the contact band.
   Ramp:  ' ' . · : ; = + * / < > { } # @   (0..14). Only 11..14 may be wisteria (ACCENT). */
import { ACCENT, hash, markSubject, reducedMotion, type Subject } from './engine'
import type { Pattern } from '../content'

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

/* ---------- Fuji in profile ---------- */
const FLAT = 0.055
/** height 0..1 of the silhouette at u (0..1), summit at `peak`, half-width `half` */
const profile = (u: number, peak = 0.5, half = 0.49) => {
  const d = Math.abs(u - peak)
  if (d < FLAT) return 1 - (d / FLAT) * 0.02
  return Math.pow(clamp(1 - (d - FLAT) / (half - FLAT), 0, 1), 1.75) * 0.98
}
/** u on the left slope where the height equals a (0..1) */
const uAt = (a: number, peak = 0.5, half = 0.49) =>
  a >= 0.98 ? peak : peak - (FLAT + (half - FLAT) * (1 - Math.pow(a / 0.98, 1 / 1.75)))

export interface RidgeSubject extends Subject {
  /** the station index the climber is heading to */
  target: number
}

/** Fuji in profile with a trail up the left flank. Stations are altitudes as a fraction of the summit. */
export function ridge(stations: number[]): RidgeSubject {
  const RM = reducedMotion()
  const G = 0.1,
    TOPM = 0.3
  let C = 1,
    R = 1,
    tt = 0,
    p = 0,
    climbCol = 0,
    half = 0.49
  let surf: Int16Array = new Int16Array(0)
  let stCols: number[] = []

  const S: RidgeSubject = {
    target: 0,
    begin(t, cols, rows, asp) {
      tt = t
      C = cols
      R = rows
      // keep Fuji's proportions: on a wide, short panel it narrows instead of flattening
      const aspect = (C / R) * asp // physical width / height
      half = Math.min(0.49, (0.72 * (1 - G - TOPM)) / 0.6 / aspect)
      p += (S.target - p) * (RM ? 1 : 0.06)
      if (Math.abs(S.target - p) < 0.002) p = S.target
      if (surf.length !== C) surf = new Int16Array(C)
      for (let i = 0; i < C; i++) {
        const u = (i + 0.5) / C
        const H = G + profile(u, 0.5, half) * (1 - G - TOPM)
        surf[i] = Math.floor((1 - H) * R)
      }
      const k = Math.floor(p),
        f = p - k
      const a = stations[k] + ((stations[Math.min(k + 1, stations.length - 1)] ?? stations[k]) - stations[k]) * f
      climbCol = Math.round(uAt(a, 0.5, half) * C - 0.5)
      stCols = stations.map((s) => Math.round(uAt(s, 0.5, half) * C - 0.5))
    },
    cell(i, j) {
      const s = surf[i]
      const u = (i + 0.5) / C
      const left = u <= 0.5
      // the climber: a blinking block one row above the trail
      if (i === climbCol && j === surf[i] - 1) return RM || tt % 1.06 < 0.7 ? 14 + ACCENT : 0
      if (i === climbCol && j === surf[i] - 2) return 13 + ACCENT
      if (i === climbCol && j === surf[i] - 3) return 3
      if (j < s) {
        // station flags
        const si = stCols.indexOf(i)
        if (si >= 0 && j === s - 1) return si <= p + 0.001 ? 13 + ACCENT : 6
        // stars
        const h = hash(i, j, 7)
        if (h < 0.018 && j < R * 0.75) {
          const tw = 0.5 + 0.5 * Math.sin(tt * (0.6 + h * 40) + h * 900)
          return tw > 0.75 ? 2 : 1
        }
        return 0
      }
      if (j === s) {
        // the trail along the surface
        if (left && i <= climbCol) return 12 + ACCENT
        return left ? 3 : 5
      }
      // inside the mountain
      const H = (R - s) / R
      const v = 1 - (j + 0.5) / R
      if (v < G * 0.9) return (i + j) % 3 === 0 ? 2 : 1 // ground
      const depth = clamp((1 - v - (1 - H)) / H, 0, 1)
      const snowLine = 1 - TOPM - (1 - G - TOPM) * 0.2 + 0.04 * Math.sin(i * 0.9) + 0.03 * hash(i, 0, 3)
      if (v > snowLine) return 12 + Math.round(hash(i, j, 1))
      const lit = left ? 0.62 : 0.32
      const strata = 0.08 * Math.sin(j * 1.3 + u * 30)
      const val = clamp(lit * (1 - depth * 0.7) + strata + (hash(i, j, 2) - 0.5) * 0.12, 0, 1)
      return 1 + Math.round(val * 8)
    },
  }
  return S
}

/* ---------- skill patterns ---------- */

function wave(): Subject {
  let C = 1,
    R = 1,
    tt = 0
  return {
    begin(t, c, r) {
      tt = t
      C = c
      R = r
    },
    cell(i, j) {
      let best = 0
      for (let k = 0; k < 4; k++) {
        const y = R / 2 + (R * 0.28 - k * 1.2) * Math.sin(i * 0.12 + tt * (0.9 + k * 0.25) + k * 1.4)
        const d = Math.abs(j - y)
        if (d < 0.6) best = Math.max(best, k === 0 ? 13 + ACCENT : 9 - k * 2)
        else if (d < 1.1) best = Math.max(best, 2)
      }
      return best
    },
  }
}

function rain(): Subject {
  let R = 1,
    tt = 0
  const tail = 7
  return {
    begin(t, _c, r) {
      tt = t
      R = r
    },
    cell(i, j) {
      if (i % 2) return 0
      const sp = 0.6 + hash(i, 1, 1) * 1.6
      const head = (tt * sp * 3 + hash(i, 2, 2) * (R + tail)) % (R + tail)
      const d = head - j
      if (d < 0 || d > tail) return j % 4 === 0 && hash(i, j, 5) < 0.06 ? 1 : 0
      if (d < 1) return 12 + ACCENT
      const glyphs = [11, 10, 9, 8, 5, 3, 2]
      return glyphs[Math.min(glyphs.length - 1, Math.floor(d))]
    },
  }
}

/** Interface design: a wireframe being drawn live. A cursor traces each box's outline in turn,
 *  placeholder content fills in, a light sweeps across, then the page clears and starts again. */
function grid(): Subject {
  const RM = reducedMotion()
  let C = 1,
    R = 1,
    tt = 0,
    cyc = 0
  // header, hero, two columns (fractions of the field)
  const boxes = [
    [0.06, 0.1, 0.88, 0.14],
    [0.06, 0.3, 0.88, 0.26],
    [0.06, 0.62, 0.42, 0.28],
    [0.52, 0.62, 0.42, 0.28],
  ]
  const PERIOD = 8 // seconds per loop
  const DRAW = 0.7 // seconds to trace one box
  const mod = (a: number, n: number) => ((a % n) + n) % n
  let rects: number[][] = []
  return {
    begin(t, c, r) {
      tt = t
      C = c
      R = r
      cyc = RM ? PERIOD * 0.7 : mod(t, PERIOD)
      rects = boxes.map(([x, y, w, h]) => [
        Math.round(x * C),
        Math.round(y * R),
        Math.round((x + w) * C) - 1,
        Math.round((y + h) * R) - 1,
      ])
    },
    cell(i, j) {
      // the last second of each loop is a blank page
      if (cyc > PERIOD - 1) return i % 6 === 0 && j % 3 === 0 ? 1 : 0
      const filled = Math.min(1, Math.max(0, (cyc - boxes.length * DRAW - 0.3) / 1.6))
      const sweep = mod(i * 0.5 + j - tt * 9, C * 0.5 + R + 16)
      const lit = !RM && sweep < 2.5 && filled >= 1
      for (let b = 0; b < rects.length; b++) {
        const [x0, y0, x1, y1] = rects[b]
        if (i < x0 || i > x1 || j < y0 || j > y1) continue
        const w = x1 - x0,
          h = y1 - y0
        const onEdge = i === x0 || i === x1 || j === y0 || j === y1
        if (onEdge) {
          // position of this cell along the outline, clockwise from the top-left corner
          const pos =
            j === y0 ? i - x0 : i === x1 ? w + (j - y0) : j === y1 ? w + h + (x1 - i) : 2 * w + h + (y1 - j)
          const prog = Math.min(1, Math.max(0, (cyc - b * DRAW) / DRAW)) * 2 * (w + h)
          if (pos > prog) return 0
          if (prog < 2 * (w + h) && pos > prog - 1.5) return 14 + ACCENT // the drawing cursor
          const corner = (i === x0 || i === x1) && (j === y0 || j === y1)
          if (corner) return 6
          if (lit) return 13 + ACCENT
          return j === y0 || j === y1 ? 5 : 3
        }
        // placeholder content fills in once every outline is drawn
        const row = j - y0,
          col = i - x0
        if (filled <= 0) return 0
        if (b === 0) return col > 1 && col < 2 + w * 0.3 * filled && row === Math.round(h / 2) ? 5 : 0
        if (b === 1) {
          if (row === 2 && col > 1 && col < 2 + w * 0.6 * filled) return lit ? 13 + ACCENT : 11
          if (row === 4 && col > 1 && col < 2 + w * 0.4 * filled) return 5
          return lit ? 7 : (i + j) % 2 === 0 ? 1 : 0
        }
        if (row % 2 === 0 && col > 1 && col < 1 + (w - 2) * filled * (0.6 + 0.4 * hash(b, row, 1))) return lit ? 7 : 3
        return 0
      }
      return i % 6 === 0 && j % 3 === 0 ? 1 : 0
    },
  }
}

function typewriter(): Subject {
  const RM = reducedMotion()
  let C = 1,
    R = 1,
    tt = 0
  return {
    begin(t, c, r) {
      tt = t
      C = c
      R = r
    },
    cell(i, j) {
      // content blocks: a title line, then paragraph lines, typing out in order
      if (j % 2 === 0 || j === 0) return 0
      const line = (j - 1) / 2
      const lines = Math.floor((R - 1) / 2)
      const margin = 2
      const len = Math.round((C - margin * 2) * (line === 0 ? 0.45 : 0.55 + hash(line, 3, 3) * 0.4))
      const cycle = lines * 1.6 + 2
      const prog = RM ? lines : ((tt * 1.2) % cycle) / 1.6 // in lines
      const done = prog - line
      const x = i - margin
      if (x < 0 || x >= len) return 0
      const typed = done >= 1 ? len : done > 0 ? Math.floor(done * len) : 0
      if (x === typed && done > 0 && done < 1) return (tt % 1.06) < 0.6 ? 14 + ACCENT : 0
      if (x >= typed) return 0
      if (line === 0) return 13
      return hash(x >> 2, line, 4) < 0.15 ? 0 : x % 7 === 6 ? 0 : 5
    },
  }
}

function gauge(): Subject {
  let C = 1,
    R = 1,
    tt = 0,
    cw = 1,
    ch = 1
  return {
    begin(t, c, r, _a, f) {
      tt = t
      C = c
      R = r
      cw = f.cw
      ch = f.ch
    },
    cell(i, j) {
      const cx = C / 2,
        cy = R * 0.88
      const dx = (i + 0.5 - cx) * cw,
        dy = (cy - j - 0.5) * ch
      const rad = Math.min(C * cw * 0.42, R * ch * 0.8)
      const r = Math.hypot(dx, dy)
      if (dy < -ch * 0.5) return 0
      const ang = Math.atan2(dy, -dx) / Math.PI // 0 at left, 1 at right
      const target = 0.96 - 0.06 * (0.5 + 0.5 * Math.sin(tt * 0.7))
      const sweep = Math.min(target, ((tt * 0.25) % 1.6) * 1.2)
      if (Math.abs(r - rad) < ch * 0.9) {
        if (ang <= sweep) return ang > sweep - 0.04 ? 14 + ACCENT : 11 + Math.round((ang / 1) * 2) + (ang > 0.85 ? ACCENT : 0)
        return 3
      }
      // ticks
      if (r < rad * 0.86 && r > rad * 0.74) {
        const tick = Math.abs(ang * 10 - Math.round(ang * 10))
        if (tick < 0.12) return 2
      }
      // needle
      const na = sweep * Math.PI
      const nx = -Math.cos(na),
        ny = Math.sin(na)
      const along = dx * nx + dy * ny,
        perp = Math.abs(dx * ny - dy * nx)
      if (along > 0 && along < rad * 0.7 && perp < cw * 0.6) return 8
      if (r < ch * 0.8) return 13
      return 0
    },
  }
}

export function skillSubject(p: Pattern): Subject {
  switch (p) {
    case 'seal':
      return markSubject()
    case 'grid':
      return grid()
    case 'rain':
      return rain()
    case 'wave':
      return wave()
    case 'type':
      return typewriter()
    case 'gauge':
      return gauge()
  }
}

/* ---------- the night sky behind the contact band ---------- */
export function nightSky(): Subject {
  let C = 1,
    R = 1,
    tt = 0
  return {
    begin(t, c, r) {
      tt = t
      C = c
      R = r
    },
    cell(i, j) {
      const u = (i + 0.5) / C
      const H = 0.04 + profile(u, 0.78, 0.3) * 0.32
      const v = 1 - (j + 0.5) / R
      if (v < H) {
        const top = H - v < 1.2 / R
        if (top) return 5
        if (v > 0.31) return 11 + ACCENT
        return 1 + Math.round(clamp((u < 0.78 ? 0.5 : 0.25) + (hash(i, j, 9) - 0.5) * 0.3, 0, 1) * 4)
      }
      const h = hash(i, j, 11)
      if (h < 0.022) {
        const tw = 0.5 + 0.5 * Math.sin(tt * (0.4 + h * 30) + h * 500)
        return tw > 0.92 && h < 0.004 ? 12 + ACCENT : tw > 0.6 ? 3 : tw > 0.3 ? 2 : 1
      }
      return 0
    },
  }
}

