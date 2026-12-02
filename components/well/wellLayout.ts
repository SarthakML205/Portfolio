export type Point = { x: number; y: number }
export type Anchor = "start" | "middle" | "end"
export type Label = Point & { anchor: Anchor }

export type WellLayout = {
  name: "wide" | "tall"
  width: number
  height: number
  font: { base: number; chip: number; small: number; response: number }
  query: { x: number; y: number; w: number; h: number }
  contextY: number
  contextChars: number
  chips: { x: number; y: number; w: number; h: number; gapX: number; gapY: number; cols: number }
  captions: { query: Label; tokens: Label; embed: Label; logits: Label; sample: Label }
  idsNote: Label
  valuesNote: Label
  well: { cx: number; cy: number; rx: number; ry: number; depth: number }
  emergeTo: Point
  emergeVia: Point
  logits: { x: number; y: number; labelRight: number; zeroL: number; zeroP: number; kL: number; kP: number; rowH: number; barH: number }
  response: { x: number; y: number; w: number; h: number; lineH: number; chars: number }
  feedback: { d: string; label: Label; landSlot: number }
}

export const WELL_LAYOUTS: Record<"wide" | "tall", WellLayout> = {
  wide: {
    name: "wide",
    width: 1200,
    height: 520,
    font: { base: 13, chip: 11, small: 11, response: 15 },
    query: { x: 24, y: 52, w: 300, h: 44 },
    contextY: 116,
    contextChars: 32,
    chips: { x: 24, y: 152, w: 69, h: 26, gapX: 8, gapY: 10, cols: 4 },
    captions: {
      query: { x: 24, y: 38, anchor: "start" },
      tokens: { x: 24, y: 132, anchor: "start" },
      embed: { x: 24, y: 244, anchor: "start" },
      logits: { x: 850, y: 60, anchor: "start" },
      sample: { x: 850, y: 332, anchor: "start" },
    },
    idsNote: { x: 24, y: 220, anchor: "start" },
    valuesNote: { x: 1180, y: 60, anchor: "end" },
    well: { cx: 600, cy: 205, rx: 212, ry: 88, depth: 140 },
    emergeTo: { x: 842, y: 190 },
    emergeVia: { x: 770, y: 380 },
    logits: { x: 850, y: 88, labelRight: 922, zeroL: 992, zeroP: 932, kL: 15, kP: 150, rowH: 28, barH: 14 },
    response: { x: 850, y: 344, w: 330, h: 90, lineH: 22, chars: 34 },
    feedback: { d: "M 846 360 C 620 28, 289 28, 289.5 165", label: { x: 520, y: 40, anchor: "middle" }, landSlot: 3 },
  },
  tall: {
    name: "tall",
    width: 360,
    height: 1030,
    font: { base: 14, chip: 12, small: 12, response: 15 },
    query: { x: 20, y: 44, w: 320, h: 44 },
    contextY: 110,
    contextChars: 42,
    chips: { x: 20, y: 150, w: 74, h: 26, gapX: 8.67, gapY: 10, cols: 4 },
    captions: {
      query: { x: 20, y: 30, anchor: "start" },
      tokens: { x: 20, y: 140, anchor: "start" },
      embed: { x: 20, y: 230, anchor: "start" },
      logits: { x: 20, y: 628, anchor: "start" },
      sample: { x: 20, y: 902, anchor: "start" },
    },
    idsNote: { x: 340, y: 140, anchor: "end" },
    valuesNote: { x: 340, y: 628, anchor: "end" },
    well: { cx: 180, cy: 330, rx: 125, ry: 50, depth: 120 },
    emergeTo: { x: 180, y: 640 },
    emergeVia: { x: 180, y: 570 },
    logits: { x: 20, y: 656, labelRight: 96, zeroL: 150, zeroP: 104, kL: 13, kP: 190, rowH: 28, barH: 14 },
    response: { x: 20, y: 914, w: 320, h: 92, lineH: 22, chars: 32 },
    feedback: { d: "M 332 930 C 346 700, 346 300, 270 163", label: { x: 340, y: 604, anchor: "end" }, landSlot: 3 },
  },
}

export const GRID_LINES = 13
const GRID_SAMPLES = 40
const THROAT = 0.17
const EDGE = THROAT / Math.sqrt(1 + THROAT * THROAT)

export function wellDepth(r: number) {
  return Math.max(0, (THROAT / Math.sqrt(r * r + THROAT * THROAT) - EDGE) / (1 - EDGE))
}

export function projectWell(layout: WellLayout, u: number, v: number, warp: number): Point {
  const { cx, cy, rx, ry, depth } = layout.well
  const k = 1 + 0.14 * v
  return { x: cx + u * rx * k, y: cy + v * ry * k + wellDepth(Math.hypot(u, v)) * warp * depth }
}

export function gridCoordinate(index: number) {
  return -1 + (2 * index) / (GRID_LINES - 1)
}

export function gridPaths(layout: WellLayout, warp: number) {
  const paths: string[] = []
  for (const axis of [0, 1]) {
    for (let line = 0; line < GRID_LINES; line++) {
      const fixed = gridCoordinate(line)
      let d = ""
      for (let sample = 0; sample <= GRID_SAMPLES; sample++) {
        const moving = -1 + (2 * sample) / GRID_SAMPLES
        const point = axis === 0 ? projectWell(layout, moving, fixed, warp) : projectWell(layout, fixed, moving, warp)
        d += `${sample === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`
      }
      paths.push(d)
    }
  }
  return paths
}

export function chipSlot(layout: WellLayout, index: number): Point {
  const { x, y, w, h, gapX, gapY, cols } = layout.chips
  const col = index % cols
  const row = Math.floor(index / cols)
  return { x: x + col * (w + gapX) + w / 2, y: y + row * (h + gapY) + h / 2 }
}

export function softmax(logits: number[], temperature: number) {
  const scaled = logits.map((logit) => logit / temperature)
  const max = Math.max(...scaled)
  const exps = scaled.map((value) => Math.exp(value - max))
  const sum = exps.reduce((total, value) => total + value, 0)
  return exps.map((value) => value / sum)
}

export function wrapText(text: string, chars: number) {
  const words = text.match(/\s*\S+/g) ?? []
  const lines: string[] = []
  let line = ""
  for (const word of words) {
    if (line && (line + word).length > chars) {
      lines.push(line)
      line = word.trimStart()
    } else {
      line = line ? line + word : word.trimStart()
    }
  }
  if (line || lines.length === 0) lines.push(line)
  return lines
}

export function quad(a: Point, control: Point, b: Point, t: number): Point {
  const u = 1 - t
  return {
    x: u * u * a.x + 2 * u * t * control.x + t * t * b.x,
    y: u * u * a.y + 2 * u * t * control.y + t * t * b.y,
  }
}

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
export const easeOut = (t: number) => 1 - (1 - t) ** 3
export const easeIn = (t: number) => t ** 2.2

export function stagger(t: number, index: number, count: number, spread: number) {
  if (count <= 1) return clamp01(t)
  const start = (index / (count - 1)) * spread
  return clamp01((t - start) / (1 - spread))
}

export function hash(text: string) {
  let value = 2166136261
  for (let index = 0; index < text.length; index++) {
    value ^= text.charCodeAt(index)
    value = Math.imul(value, 16777619)
  }
  return value >>> 0
}
