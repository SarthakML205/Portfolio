import {
  chipSlot,
  clamp01,
  easeIn,
  easeInOut,
  easeOut,
  gridPaths,
  hash,
  lerp,
  projectWell,
  quad,
  softmax,
  stagger,
  wrapText,
  type Point,
  type WellLayout,
} from "./wellLayout"

export type WellQuery = { text: string; tokens: string[]; steps: string[] }

export type WellConfig = {
  temperature: { min: number; max: number; step: number; initial: number }
  timing: {
    typeChar: number
    typeHold: number
    split: number
    toIds: number
    idHold: number
    embed: number
    embedHold: number
    fallEach: number
    fallStagger: number
    orbit: number
    layers: number
    emerge: number
    logitsIn: number
    logitsHold: number
    softmax: number
    probHold: number
    spark: number
    drop: number
    feedback: number
    reembed: number
    loopPause: number
  }
  speedup: number
  minSpeed: number
  warp: { fall: number; hover: number; response: number }
  logitTemplate: number[]
  fillers: string[]
  queries: WellQuery[]
  copy: {
    status: string[]
    reduced: string
    wellTip: string
    context: string
  }
}

export const CHIP_SLOTS = 8
export const ROWS = 8
export const BARS = 7
export const RINGS = [70, 56, 42, 28]
export const RESPONSE_LINES = 3

type ChipDom = { g: SVGGElement; mark: SVGTSpanElement; body: SVGTSpanElement; id: SVGTextElement; bars: SVGGElement; barRects: SVGRectElement[] }
type RowDom = { label: SVGTextElement; bar: SVGRectElement; value: SVGTextElement }

export type WellDom = {
  status: HTMLElement | null
  query: SVGTextElement | null
  queryCaret: SVGRectElement | null
  context: SVGTextElement | null
  chips: (ChipDom | null)[]
  feed: ChipDom | null
  grid: (SVGPathElement | null)[]
  core: SVGGElement | null
  rings: (SVGEllipseElement | null)[]
  layersCaption: SVGTextElement | null
  emerge: SVGCircleElement | null
  axis: SVGLineElement | null
  rows: (RowDom | null)[]
  spark: SVGCircleElement | null
  drop: SVGTextElement | null
  response: (SVGTextElement | null)[]
  responseCaret: SVGRectElement | null
  feedbackGroup: SVGGElement | null
  feedbackPath: SVGPathElement | null
  captions: (SVGTextElement | null)[]
  tip: SVGGElement | null
  tipRect: SVGRectElement | null
  tipText: SVGTextElement | null
}

export function emptyWellDom(): WellDom {
  return {
    status: null,
    query: null,
    queryCaret: null,
    context: null,
    chips: [],
    feed: null,
    grid: [],
    core: null,
    rings: [],
    layersCaption: null,
    emerge: null,
    axis: null,
    rows: [],
    spark: null,
    drop: null,
    response: [],
    responseCaret: null,
    feedbackGroup: null,
    feedbackPath: null,
    captions: [],
    tip: null,
    tipRect: null,
    tipText: null,
  }
}

export function readChip(g: SVGGElement | null): ChipDom | null {
  if (!g) return null
  const pick = <T extends Element>(role: string) => g.querySelector(`[data-r="${role}"]`) as T
  const bars = pick<SVGGElement>("bars")
  return {
    g,
    mark: pick("mark"),
    body: pick("body"),
    id: pick("id"),
    bars,
    barRects: Array.from(bars.querySelectorAll("rect")),
  }
}

export function readRow(g: SVGGElement | null): RowDom | null {
  if (!g) return null
  const pick = <T extends Element>(role: string) => g.querySelector(`[data-r="${role}"]`) as T
  return { label: pick("label"), bar: pick("bar"), value: pick("value") }
}

type Candidate = { token: string; logit: number }

type Chip = { spawn: number; idMix: number; embed: number; fall: number; orbit: number; done: boolean }

type Phase = {
  stage: number
  dur: number
  enter?: () => void
  update?: (t: number) => void
  exit?: () => void
}

type Run = {
  index: number
  query: WellQuery
  ids: number[]
  steps: Candidate[][]
  answer: string
}

const newChip = (): Chip => ({ spawn: 0, idMix: 0, embed: 0, fall: 0, orbit: 0, done: false })

export function tokenId(token: string) {
  return 1000 + (hash(token) % 48000)
}

export function showToken(token: string) {
  return token.startsWith(" ") ? { mark: "▁", body: token.slice(1) } : { mark: "", body: token }
}

function formatLogit(value: number) {
  const text = Math.abs(value).toFixed(1)
  return value < 0 ? `−${text}` : text
}

export function buildRun(config: WellConfig, index: number): Run {
  const query = config.queries[index]
  const steps = query.steps.map((spec, step) => {
    const options = spec.split("|")
    for (const filler of config.fillers) {
      if (options.length >= ROWS) break
      if (!options.includes(filler)) options.push(filler)
    }
    return options
      .slice(0, ROWS)
      .map((token, rank) => {
        const jitter = ((hash(`${query.text}:${step}:${rank}`) % 1000) / 1000 - 0.5) * 0.5
        return { token, logit: Math.round((config.logitTemplate[rank] + (rank === 0 ? Math.abs(jitter) : jitter)) * 10) / 10 }
      })
      .sort((a, b) => b.logit - a.logit)
  })
  return {
    index,
    query,
    ids: query.tokens.map(tokenId),
    steps,
    answer: query.steps.map((spec) => spec.split("|")[0]).join(""),
  }
}

export function createWellEngine(config: WellConfig, getLayout: () => WellLayout | null, dom: WellDom) {
  const T = config.timing
  let run = buildRun(config, 0)
  let phases: Phase[] = []
  let phaseIndex = 0
  let phaseTime = 0
  let restarted = false
  let temperature = config.temperature.initial
  let drawnWarp = -1
  let drawnLayout = ""
  let drawnStage = -1
  let finalText = ""

  const scene = {
    time: 0,
    stage: 1,
    typed: 0,
    chips: [] as Chip[],
    feed: { ...newChip(), along: 0, on: false, text: "" },
    warp: 1,
    heat: 0,
    hoverWell: false,
    hoverRow: -1,
    layers: -1,
    emerge: -1,
    step: 0,
    rowsIn: 0,
    mix: 0,
    pick: -1,
    spark: -1,
    drop: -1,
    dropText: "",
    response: "",
    arc: 0,
    caret: true,
    still: false,
  }

  function probabilities() {
    const candidates = run.steps[scene.step] ?? []
    return softmax(
      candidates.map((candidate) => candidate.logit),
      temperature,
    )
  }

  function resetScene() {
    scene.typed = 0
    scene.chips = run.query.tokens.map(newChip)
    scene.feed = { ...newChip(), along: 0, on: false, text: "" }
    scene.heat = 0
    scene.layers = -1
    scene.emerge = -1
    scene.step = 0
    scene.rowsIn = 0
    scene.mix = 0
    scene.pick = -1
    scene.spark = -1
    scene.drop = -1
    scene.response = ""
    scene.arc = 0
    scene.still = false
    scene.caret = true
  }

  function buildPhases() {
    const list: Phase[] = []
    const count = run.query.tokens.length
    const add = (phase: Phase) => list.push(phase)
    const chips = () => scene.chips

    add({ stage: 1, dur: run.query.text.length * T.typeChar, update: (t) => (scene.typed = Math.round(t * run.query.text.length)) })
    add({ stage: 1, dur: T.typeHold })
    add({ stage: 2, dur: T.split, update: (t) => chips().forEach((chip, i) => (chip.spawn = stagger(t, i, count, 0.5))) })
    add({ stage: 2, dur: T.toIds, update: (t) => chips().forEach((chip, i) => (chip.idMix = stagger(t, i, count, 0.5))) })
    add({ stage: 2, dur: T.idHold })
    add({ stage: 3, dur: T.embed, update: (t) => chips().forEach((chip, i) => (chip.embed = stagger(t, i, count, 0.4))) })
    add({ stage: 3, dur: T.embedHold })

    run.steps.forEach((candidates, step) => {
      const speed = step === 0 ? 1 : Math.max(config.minSpeed, config.speedup ** step)
      const falling = () => (step === 0 ? chips() : [scene.feed])

      if (step > 0) {
        add({
          stage: 6,
          dur: T.feedback * speed,
          enter: () => {
            scene.feed = { ...newChip(), spawn: 1, along: 0, on: true, text: scene.dropText }
            scene.arc = 1
          },
          update: (t) => {
            scene.feed.along = easeInOut(t)
            scene.rowsIn = 1 - t
          },
        })
        add({ stage: 3, dur: T.reembed * speed, update: (t) => (scene.feed.embed = t) })
      }

      const fallDur = step === 0 ? T.fallEach + T.fallStagger * (count - 1) : T.fallEach * speed
      add({
        stage: 4,
        dur: fallDur,
        update: (t) => {
          if (step === 0) {
            chips().forEach((chip, i) => (chip.fall = clamp01((t * fallDur - i * T.fallStagger) / T.fallEach)))
            scene.heat = chips().reduce((sum, chip) => sum + easeIn(chip.fall), 0) / Math.max(1, count)
          } else {
            scene.feed.fall = t
            scene.heat = easeIn(t)
          }
        },
      })
      add({
        stage: 4,
        dur: T.orbit * speed,
        update: (t) => {
          scene.heat = 1
          falling().forEach((chip) => (chip.orbit = t))
        },
        exit: () => falling().forEach((chip) => (chip.done = true)),
      })
      add({ stage: 4, dur: T.layers * speed, update: (t) => (scene.layers = t), exit: () => (scene.layers = -1) })
      add({
        stage: 5,
        dur: T.emerge * speed,
        enter: () => {
          scene.step = step
          scene.pick = -1
          scene.mix = 0
          scene.rowsIn = 0
        },
        update: (t) => {
          scene.emerge = t
          scene.heat = 1 - t
        },
        exit: () => (scene.emerge = -1),
      })
      add({ stage: 5, dur: T.logitsIn * speed, update: (t) => (scene.rowsIn = t) })
      add({ stage: 5, dur: T.logitsHold * speed })
      add({ stage: 5, dur: T.softmax * speed, update: (t) => (scene.mix = easeInOut(t)) })
      add({ stage: 5, dur: T.probHold * speed })
      add({
        stage: 6,
        dur: T.spark * speed,
        enter: () => {
          // The shown token is the mode. Softmax is monotonic, so the top logit stays the most likely at every temperature.
          scene.pick = 0
          scene.dropText = candidates[0].token
        },
        update: (t) => (scene.spark = t),
        exit: () => (scene.spark = -1),
      })
      add({
        stage: 6,
        dur: T.drop * speed,
        update: (t) => (scene.drop = easeInOut(t)),
        exit: () => {
          scene.response += scene.dropText
          scene.drop = -1
        },
      })
    })

    add({ stage: 6, dur: T.loopPause, exit: () => startRun((run.index + 1) % config.queries.length) })
    return list
  }

  function startRun(index: number) {
    run = buildRun(config, index)
    resetScene()
    phases = buildPhases()
    phaseIndex = 0
    phaseTime = 0
    restarted = true
    phases[0].enter?.()
    scene.stage = phases[0].stage
  }

  function showFinal(index: number) {
    run = buildRun(config, index)
    resetScene()
    phases = []
    scene.still = true
    scene.typed = run.query.text.length
    scene.chips.forEach((chip) => {
      chip.spawn = 1
      chip.idMix = 1
      chip.embed = 1
    })
    scene.step = 0
    scene.rowsIn = 1
    scene.mix = 1
    scene.pick = 0
    scene.response = run.answer
    scene.arc = 1
    scene.stage = 0
    scene.caret = false
    draw()
  }

  function tick(dt: number) {
    if (phases.length === 0) return
    scene.time += dt
    phaseTime += dt
    while (phaseTime >= phases[phaseIndex].dur) {
      const phase = phases[phaseIndex]
      phase.update?.(1)
      phaseTime -= phase.dur
      phase.exit?.()
      if (restarted) {
        restarted = false
        phaseTime = 0
        break
      }
      phaseIndex = Math.min(phaseIndex + 1, phases.length - 1)
      phases[phaseIndex].enter?.()
      scene.stage = phases[phaseIndex].stage
    }
    restarted = false
    const phase = phases[phaseIndex]
    phase.update?.(phase.dur > 0 ? phaseTime / phase.dur : 1)
    const goal = 1 + config.warp.fall * scene.heat + (scene.hoverWell ? config.warp.hover : 0)
    scene.warp += (goal - scene.warp) * (1 - Math.exp(-dt * config.warp.response))
    draw()
  }

  function orbitStart(layout: WellLayout, index: number, count: number): Point {
    const core = projectWell(layout, 0, 0, scene.warp)
    const angle = (index / Math.max(1, count)) * Math.PI * 2
    return { x: core.x + Math.cos(angle) * 46, y: core.y + Math.sin(angle) * 13 }
  }

  function chipPose(layout: WellLayout, chip: Chip, index: number, count: number, home: Point, from: Point) {
    if (chip.done) return { x: home.x, y: home.y, s: 0.4, o: 0 }
    if (chip.fall <= 0) {
      const t = easeOut(chip.spawn)
      return { x: lerp(from.x, home.x, t), y: lerp(from.y, home.y, t), s: lerp(0.7, 1, t), o: chip.spawn }
    }
    const end = orbitStart(layout, index, count)
    if (chip.orbit <= 0) {
      const control = { x: lerp(home.x, end.x, 0.55), y: Math.min(home.y, end.y) - 70 }
      const t = easeIn(chip.fall)
      const point = quad(home, control, end, t)
      return { x: point.x, y: point.y, s: lerp(1, 0.45, t), o: 1 }
    }
    const core = projectWell(layout, 0, 0, scene.warp)
    const angle = (index / Math.max(1, count)) * Math.PI * 2 + chip.orbit * Math.PI * 1.3
    const radius = 1 - 0.6 * chip.orbit
    return {
      x: core.x + Math.cos(angle) * 46 * radius,
      y: core.y + Math.sin(angle) * 13 * radius,
      s: 0.45 * (1 - 0.4 * chip.orbit),
      o: 1 - easeIn(chip.orbit),
    }
  }

  function drawChip(node: ChipDom | null, chip: Chip, pose: { x: number; y: number; s: number; o: number }, token: string, id: number, seed: number) {
    if (!node) return
    node.g.setAttribute("transform", `translate(${pose.x.toFixed(1)} ${pose.y.toFixed(1)}) scale(${pose.s.toFixed(3)})`)
    node.g.style.opacity = pose.o.toFixed(3)
    const shown = showToken(token)
    if (node.body.textContent !== shown.body) {
      node.mark.textContent = shown.mark
      node.body.textContent = shown.body
      node.id.textContent = String(id)
    }
    const tokenOpacity = (1 - chip.idMix) * (1 - chip.embed)
    node.mark.parentElement?.setAttribute("opacity", tokenOpacity.toFixed(3))
    node.id.setAttribute("opacity", (chip.idMix * (1 - chip.embed)).toFixed(3))
    node.bars.setAttribute("opacity", chip.embed.toFixed(3))
    if (chip.embed > 0) {
      node.barRects.forEach((bar, index) => {
        const wave = scene.still ? 0.5 + 0.45 * Math.sin(seed + index * 1.7) : 0.25 + 0.75 * Math.abs(Math.sin(scene.time * (2.6 + index * 0.37) + seed + index))
        bar.setAttribute("transform", `translate(${(index - (BARS - 1) / 2) * 7} 0) scale(1 ${(wave * 16).toFixed(2)})`)
      })
    }
  }

  function draw() {
    const layout = getLayout()
    if (!layout) return
    const layoutChanged = drawnLayout !== layout.name
    drawnLayout = layout.name

    if (dom.status && drawnStage !== scene.stage) {
      dom.status.textContent = scene.still ? config.copy.reduced : config.copy.status[Math.max(0, scene.stage - 1)]
      drawnStage = scene.stage
    }
    if (scene.still && finalText !== run.query.text && dom.status) {
      dom.status.textContent = config.copy.reduced
      finalText = run.query.text
    }

    const caretOn = scene.caret && Math.sin(scene.time * 6) > -0.2
    const typed = run.query.text.slice(0, scene.typed)
    if (dom.query && dom.query.textContent !== typed) dom.query.textContent = typed
    if (dom.queryCaret) {
      const charW = layout.font.base * 0.6
      dom.queryCaret.setAttribute("x", (layout.query.x + 14 + typed.length * charW).toFixed(1))
      dom.queryCaret.style.opacity = scene.stage === 1 && caretOn ? "1" : "0"
    }
    if (dom.context) {
      const full = scene.response ? `${typed} › ${scene.response}` : typed
      const tail = full.length > layout.contextChars ? `…${full.slice(-layout.contextChars + 1)}` : full
      const text = `${config.copy.context} ${tail}`
      if (dom.context.textContent !== text) dom.context.textContent = text
    }

    if (layoutChanged || Math.abs(scene.warp - drawnWarp) > 0.002) {
      const paths = gridPaths(layout, scene.warp)
      dom.grid.forEach((path, index) => path?.setAttribute("d", paths[index]))
      drawnWarp = scene.warp
    }

    const core = projectWell(layout, 0, 0, scene.warp)
    dom.core?.setAttribute("transform", `translate(${core.x.toFixed(1)} ${core.y.toFixed(1)})`)
    dom.rings.forEach((ring, index) => {
      if (!ring) return
      const center = (index + 0.5) / RINGS.length
      const pulse = scene.layers >= 0 ? Math.max(0, 1 - Math.abs(scene.layers - center) * 5) : 0
      ring.setAttribute("transform", `scale(${(1 + 0.08 * pulse).toFixed(3)})`)
      ring.style.opacity = (0.3 + 0.7 * pulse).toFixed(3)
    })
    dom.layersCaption?.setAttribute("fill", scene.stage === 4 ? "var(--burgundy-bright)" : "var(--muted)")

    const count = run.query.tokens.length
    for (let index = 0; index < CHIP_SLOTS; index++) {
      const node = dom.chips[index]
      if (!node) continue
      const chip = scene.chips[index]
      if (!chip) {
        node.g.style.opacity = "0"
        continue
      }
      const home = chipSlot(layout, index)
      const charW = layout.font.base * 0.6
      const offset = run.query.tokens.slice(0, index).join("").length + run.query.tokens[index].length / 2
      const from = { x: layout.query.x + 14 + offset * charW, y: layout.query.y + layout.query.h / 2 }
      drawChip(node, chip, chipPose(layout, chip, index, count, home, from), run.query.tokens[index], run.ids[index], index * 2.1)
    }

    const feed = scene.feed
    if (dom.feed) {
      if (!feed.on) {
        dom.feed.g.style.opacity = "0"
      } else {
        const land = chipSlot(layout, layout.feedback.landSlot)
        let pose = chipPose(layout, feed, layout.feedback.landSlot, CHIP_SLOTS, land, land)
        if (feed.along < 1 && dom.feedbackPath) {
          const length = dom.feedbackPath.getTotalLength()
          const point = dom.feedbackPath.getPointAtLength(length * feed.along)
          pose = { x: point.x, y: point.y, s: 0.9, o: 1 }
        }
        drawChip(dom.feed, feed, pose, feed.text, tokenId(feed.text), 5.3)
      }
    }

    if (dom.feedbackGroup) dom.feedbackGroup.style.opacity = String(scene.arc)

    if (dom.emerge) {
      if (scene.emerge < 0) {
        dom.emerge.style.opacity = "0"
      } else {
        const point = quad(core, layout.emergeVia, layout.emergeTo, easeInOut(scene.emerge))
        dom.emerge.setAttribute("transform", `translate(${point.x.toFixed(1)} ${point.y.toFixed(1)})`)
        dom.emerge.style.opacity = Math.sin(Math.PI * scene.emerge).toFixed(3)
      }
    }

    const candidates = run.steps[scene.step] ?? []
    const probs = probabilities()
    const { logits } = layout
    const zero = lerp(logits.zeroL, logits.zeroP, scene.mix)
    if (dom.axis) {
      dom.axis.setAttribute("transform", `translate(${zero.toFixed(1)} 0)`)
      dom.axis.style.opacity = (scene.rowsIn * 0.8).toFixed(3)
    }
    const charRow = layout.font.small * 0.6
    let sparkPoint: Point | null = null
    let dropFrom: Point | null = null
    for (let index = 0; index < ROWS; index++) {
      const row = dom.rows[index]
      const candidate = candidates[index]
      if (!row || !candidate) continue
      const y = logits.y + index * logits.rowH
      const width = lerp(candidate.logit * logits.kL, probs[index] * logits.kP, scene.mix)
      const shown = showToken(candidate.token)
      const label = `${shown.mark}${shown.body}`
      if (row.label.textContent !== label) row.label.textContent = label
      const value = scene.mix < 0.5 ? formatLogit(candidate.logit) : `${(probs[index] * 100).toFixed(1)}%`
      if (row.value.textContent !== value) row.value.textContent = value
      row.bar.setAttribute("transform", `translate(${zero.toFixed(1)} ${y}) scale(${width.toFixed(2)} 1)`)
      row.value.setAttribute("x", (zero + Math.max(width, 0) + 6).toFixed(1))
      const picked = index === scene.pick
      const hovered = index === scene.hoverRow
      row.bar.setAttribute("fill", picked ? "var(--burgundy-bright)" : hovered ? "var(--ink)" : "var(--muted)")
      row.bar.setAttribute("fill-opacity", picked || hovered ? "0.95" : "0.55")
      row.label.setAttribute("fill", picked ? "var(--burgundy-bright)" : "var(--ink)")
      row.value.setAttribute("fill", picked ? "var(--burgundy-bright)" : "var(--muted)")
      const parent = row.label.parentElement
      if (parent) parent.style.opacity = stagger(scene.rowsIn, index, ROWS, 0.5).toFixed(3)
      if (picked) {
        sparkPoint = { x: zero + width, y }
        dropFrom = { x: logits.labelRight - label.length * charRow, y: y + layout.font.small * 0.35 }
      }
    }

    if (dom.spark) {
      if (scene.spark < 0 || !sparkPoint) {
        dom.spark.style.opacity = "0"
      } else {
        dom.spark.setAttribute("transform", `translate(${sparkPoint.x.toFixed(1)} ${sparkPoint.y.toFixed(1)}) scale(${(0.4 + 1.8 * scene.spark).toFixed(3)})`)
        dom.spark.style.opacity = (1 - scene.spark).toFixed(3)
      }
    }

    const { response } = layout
    const charResp = layout.font.response * 0.6
    const lines = wrapText(scene.response, response.chars).slice(-RESPONSE_LINES)
    dom.response.forEach((line, index) => {
      if (!line) return
      const text = lines[index] ?? ""
      if (line.textContent !== text) line.textContent = text
    })
    const lastIndex = Math.max(0, lines.length - 1)
    const last = lines[lastIndex] ?? ""
    const caretPoint = {
      x: response.x + 14 + last.length * charResp,
      y: response.y + 30 + lastIndex * response.lineH,
    }
    if (dom.responseCaret) {
      dom.responseCaret.setAttribute("transform", `translate(${(caretPoint.x + 1).toFixed(1)} ${(caretPoint.y - layout.font.response * 0.8).toFixed(1)})`)
      dom.responseCaret.style.opacity = scene.caret && caretOn ? "1" : "0"
    }

    if (dom.drop) {
      if (scene.drop < 0 || !dropFrom) {
        dom.drop.style.opacity = "0"
      } else {
        const wrapped = wrapText(scene.response + scene.dropText, response.chars).slice(-RESPONSE_LINES)
        const row = wrapped.length - 1
        const tail = wrapped[row] ?? ""
        const token = row > lastIndex || scene.response === "" ? scene.dropText.trimStart() : scene.dropText
        const to = { x: response.x + 14 + (tail.length - token.length) * charResp, y: response.y + 30 + row * response.lineH }
        const t = scene.drop
        const x = lerp(dropFrom.x, to.x, t)
        const y = lerp(dropFrom.y, to.y, t) - Math.sin(Math.PI * t) * 24
        const size = lerp(layout.font.small, layout.font.response, t)
        if (dom.drop.textContent !== token) dom.drop.textContent = token
        dom.drop.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`)
        dom.drop.setAttribute("font-size", size.toFixed(2))
        dom.drop.style.opacity = "1"
      }
    }

    const active = scene.still ? 0 : scene.stage
    dom.captions.forEach((caption, index) => {
      const stage = [1, 2, 3, 5, 6][index]
      caption?.setAttribute("fill", stage === active ? "var(--burgundy-bright)" : "var(--muted)")
    })

    drawTip(layout, core)
  }

  function drawTip(layout: WellLayout, core: Point) {
    const { tip, tipRect, tipText } = dom
    if (!tip || !tipRect || !tipText) return
    let text = ""
    let at: Point | null = null
    const candidates = run.steps[scene.step] ?? []
    if (scene.hoverRow >= 0 && scene.rowsIn > 0.5 && candidates[scene.hoverRow]) {
      const candidate = candidates[scene.hoverRow]
      const shown = showToken(candidate.token)
      const p = probabilities()[scene.hoverRow]
      text = `“${shown.mark}${shown.body}” · p = ${(p * 100).toFixed(1)}% · logit ${formatLogit(candidate.logit)}`
      at = { x: layout.logits.x, y: layout.logits.y + scene.hoverRow * layout.logits.rowH - 22 }
    } else if (scene.hoverWell) {
      text = config.copy.wellTip
      at = { x: core.x - (text.length * layout.font.small * 0.6) / 2 - 10, y: layout.well.cy - layout.well.ry - 34 }
    }
    if (!at) {
      tip.style.opacity = "0"
      return
    }
    const width = text.length * layout.font.small * 0.6 + 20
    const x = Math.min(layout.width - width - 4, Math.max(4, at.x))
    if (tipText.textContent !== text) tipText.textContent = text
    tipRect.setAttribute("width", width.toFixed(1))
    tip.setAttribute("transform", `translate(${x.toFixed(1)} ${at.y.toFixed(1)})`)
    tip.style.opacity = "1"
  }

  return {
    startRun,
    showFinal,
    tick,
    draw,
    get index() {
      return run.index
    },
    get running() {
      return phases.length > 0
    },
    setTemperature(value: number) {
      temperature = value
      draw()
    },
    setHoverRow(index: number) {
      scene.hoverRow = index
      draw()
    },
    setHoverWell(on: boolean) {
      scene.hoverWell = on
      if (scene.still || phases.length === 0) {
        scene.warp = 1 + (on ? config.warp.hover : 0)
      }
      draw()
    },
  }
}

export type WellEngine = ReturnType<typeof createWellEngine>
