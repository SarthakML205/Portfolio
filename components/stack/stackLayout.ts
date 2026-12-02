export type Rect = { x: number; y: number; w: number; h: number }
export type Spot = { x: number; y: number }

export type StackLayout = {
  name: "wide" | "tall"
  width: number
  height: number
  axis: "x" | "y"
  font: { title: number; caption: number; chip: number; mini: number }
  chipH: number
  chipGap: number
  tray: { x: number; y: number; w: number; label: Spot }
  nodes: Rect[]
  captionChars: number
  captionLineH: number
  title: (node: Rect) => Spot
  caption: (node: Rect) => Spot
  mini: (node: Rect) => Spot
  chipArea: (node: Rect) => { x: number; y: number; w: number }
  route: string
  evalBand: Rect
  evalTitle: Spot
  evalCaption: Spot
  evalChars: number
  evalChipArea: { x: number; y: number; w: number }
  loop: string
  stream: string
}

const WIDE_NODE = { x: 16, y: 72, w: 158, h: 214, step: 176 }
const wideNodes = Array.from({ length: 7 }, (_, index) => ({ x: WIDE_NODE.x + index * WIDE_NODE.step, y: WIDE_NODE.y, w: WIDE_NODE.w, h: WIDE_NODE.h }))
const wideMid = wideNodes[0].y + 112
const wideCenter = (index: number) => wideNodes[index].x + wideNodes[index].w / 2
const wideBranch = wideNodes[2]

const TALL_NODE = { x: 44, y: 156, w: 296, h: 168, step: 184 }
const tallNodes = Array.from({ length: 7 }, (_, index) => ({ x: TALL_NODE.x, y: TALL_NODE.y + index * TALL_NODE.step, w: TALL_NODE.w, h: TALL_NODE.h }))
const tallEval = { x: 16, y: tallNodes[6].y + TALL_NODE.h + 24, w: 328, h: 112 }

export const STACK_LAYOUTS: Record<"wide" | "tall", StackLayout> = {
  wide: {
    name: "wide",
    width: 1240,
    height: 430,
    axis: "x",
    font: { title: 12, caption: 10.5, chip: 10.5, mini: 8 },
    chipH: 20,
    chipGap: 6,
    tray: { x: 20, y: 28, w: 1200, label: { x: 20, y: 18 } },
    nodes: wideNodes,
    captionChars: 20,
    captionLineH: 14,
    title: (node) => ({ x: node.x + 12, y: node.y + 20 }),
    caption: (node) => ({ x: node.x + 12, y: node.y + 36 }),
    mini: (node) => ({ x: node.x + 12, y: node.y + 62 }),
    chipArea: (node) => ({ x: node.x + 10, y: node.y + 158, w: node.w - 20 }),
    // Along the node centers, detouring through the retrieval branch inside orchestration.
    route: `M ${wideCenter(0)} ${wideMid} H ${wideBranch.x + 16} C ${wideBranch.x + 36} ${wideMid}, ${wideBranch.x + 44} ${wideBranch.y + 78}, ${wideBranch.x + 72} ${wideBranch.y + 78} H ${wideBranch.x + wideBranch.w - 28} C ${wideBranch.x + wideBranch.w} ${wideBranch.y + 78}, ${wideBranch.x + wideBranch.w + 16} ${wideMid}, ${wideNodes[3].x + 8} ${wideMid} H ${wideCenter(6)}`,
    evalBand: { x: 16, y: 302, w: 1208, h: 108 },
    evalTitle: { x: 132, y: 328 },
    evalCaption: { x: 132, y: 346 },
    evalChars: 80,
    evalChipArea: { x: 980, y: 360, w: 220 },
    loop: `M ${wideCenter(6)} ${wideMid} V 372 Q ${wideCenter(6)} 390 ${wideCenter(6) - 18} 390 H ${wideCenter(0) + 16} Q ${wideCenter(0)} 390 ${wideCenter(0)} 372 V ${wideMid}`,
    stream: `M ${wideCenter(6)} ${wideNodes[0].y} C 980 ${wideNodes[0].y - 16}, 260 ${wideNodes[0].y - 16}, ${wideCenter(0)} ${wideNodes[0].y}`,
  },
  tall: {
    name: "tall",
    width: 360,
    height: tallEval.y + tallEval.h + 16,
    axis: "y",
    font: { title: 13, caption: 11.5, chip: 11.5, mini: 9 },
    chipH: 22,
    chipGap: 6,
    tray: { x: 20, y: 14, w: 320, label: { x: 20, y: 10 } },
    nodes: tallNodes,
    captionChars: 16,
    captionLineH: 15,
    title: (node) => ({ x: node.x + 16, y: node.y + 24 }),
    caption: (node) => ({ x: node.x + 16, y: node.y + 44 }),
    mini: (node) => ({ x: node.x + 150, y: node.y + 16 }),
    chipArea: (node) => ({ x: node.x + 14, y: node.y + 108, w: node.w - 28 }),
    route: `M 26 ${tallNodes[0].y + 20} V ${tallNodes[2].y + 28} C 26 ${tallNodes[2].y + 52}, 78 ${tallNodes[2].y + 40}, 78 ${tallNodes[2].y + 70} C 78 ${tallNodes[2].y + 100}, 26 ${tallNodes[2].y + 96}, 26 ${tallNodes[2].y + 120} V ${tallNodes[6].y + TALL_NODE.h - 16}`,
    evalBand: tallEval,
    evalTitle: { x: tallEval.x + 50, y: tallEval.y + 26 },
    evalCaption: { x: tallEval.x + 50, y: tallEval.y + 46 },
    evalChars: 34,
    evalChipArea: { x: tallEval.x + 50, y: tallEval.y + 70, w: 250 },
    loop: `M 26 ${tallNodes[6].y + TALL_NODE.h - 16} V ${tallEval.y + 56}`,
    stream: `M 348 ${tallNodes[6].y + 48} C 358 ${tallNodes[4].y}, 358 ${tallNodes[1].y}, 348 ${tallNodes[0].y + 40}`,
  },
}

export function chipWidth(label: string, font: number) {
  return Math.round(label.length * font * 0.6 + 16)
}

export function flow(labels: string[], area: { x: number; y: number; w: number }, font: number, height: number, gap: number, center = false) {
  const rows: { label: string; w: number }[][] = [[]]
  let used = 0
  for (const label of labels) {
    const w = chipWidth(label, font)
    if (used > 0 && used + w > area.w) {
      rows.push([])
      used = 0
    }
    rows[rows.length - 1].push({ label, w })
    used += w + gap
  }
  const spots = new Map<string, Rect>()
  rows.forEach((row, rowIndex) => {
    const total = row.reduce((sum, chip) => sum + chip.w, 0) + gap * (row.length - 1)
    let x = area.x + (center ? (area.w - total) / 2 : 0)
    for (const chip of row) {
      spots.set(chip.label, { x, y: area.y + rowIndex * (height + gap), w: chip.w, h: height })
      x += chip.w + gap
    }
  })
  return spots
}

export function wrapWords(text: string, chars: number) {
  const lines: string[] = []
  let line = ""
  for (const word of text.split(" ")) {
    if (line && `${line} ${word}`.length > chars) {
      lines.push(line)
      line = word
    } else {
      line = line ? `${line} ${word}` : word
    }
  }
  if (line) lines.push(line)
  return lines
}

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
