"use client"

import { useMotionValueEvent, useScroll } from "motion/react"
import { useEffect, useId, useRef, useState, useSyncExternalStore, type FocusEvent, type KeyboardEvent, type MouseEvent } from "react"
import { useReducedMotion } from "@/components/useReducedMotion"
import {
  STACK_LAYOUTS,
  chipWidth,
  clamp01,
  easeInOut,
  flow,
  lerp,
  wrapWords,
  type Rect,
  type StackLayout,
} from "./stackLayout"

export const STACK_CONFIG = {
  // Desktop only. The diagram sticks while this much page scrolls under it.
  pinHeight: "280vh",
  wideQuery: "(min-width: 768px)",
  colors: {
    accent: "var(--burgundy-bright)",
    ink: "var(--ink)",
    muted: "var(--muted)",
    line: "var(--line)",
    stage: "var(--well-stage)",
    panel: "var(--well-fill)",
  },
  stages: [
    {
      title: "Client",
      chips: ["React", "Streamlit"],
      caption: "An interface a person can check",
      detail: "The page or app a person actually uses. It sends the request and shows the streamed reply, including where it came from.",
    },
    {
      title: "API",
      chips: ["FastAPI", "Docker", "Linux"],
      caption: "Typed endpoints, containerized",
      detail: "A typed HTTP boundary. Requests are validated here, and the service runs in a container on Linux.",
    },
    {
      title: "Orchestration",
      chips: ["LangGraph", "Python"],
      caption: "Route intent to the right tool",
      detail: "The request’s intent picks a tool: search, a structured lookup, or a follow-up question. Only the chosen branch runs.",
    },
    {
      title: "Retrieval",
      chips: ["Qdrant"],
      caption: "Dense + sparse, then re-rank",
      detail: "Dense and sparse search run together. Their hits are merged and re-ranked, and the top results go to the model.",
    },
    {
      title: "Inference",
      chips: ["vLLM", "CUDA", "AWQ"],
      caption: "Batched, quantized serving",
      detail: "The model runs on GPUs, quantized, with requests batched so one forward pass serves several of them.",
    },
    {
      title: "Workers",
      chips: ["Celery"],
      caption: "Heavy jobs off the request path",
      detail: "Slow jobs, such as indexing or a long export, go on a queue. They do not sit on the person’s request.",
    },
    {
      title: "Answer",
      chips: [] as string[],
      caption: "Every answer links to its source",
      detail: "Tokens stream back to the client. A cite chip points at the source the answer was drawn from.",
    },
    {
      title: "Evaluation",
      chips: ["PyTorch"],
      caption: "Checks that tell me whether an answer is real",
      detail: "Separate checks ask whether the answer is grounded and whether the tools behaved. That is how I know the reply is real.",
    },
  ],
  labels: {
    tray: "skills",
    replay: "Replay",
    overview: "Skip to overview",
    progress: "Request progress",
    aria: "A request travelling through a production language-model system, from the client to the checked answer.",
    summary:
      "One request moves through eight stages: a client, a typed API, an orchestrator that picks one tool, hybrid retrieval, batched GPU inference, background workers off to the side, a streamed answer with a source, and an evaluation check under the whole path. Each tool flies into the stage that uses it.",
    reduced:
      "Reduced motion is on, so this is the finished stack. Every stage is lit and each tool sits where it is used. Focus a stage to read what that layer does.",
  },
}

const C = STACK_CONFIG.colors
const MONO = { fontFamily: "var(--font-plex-mono), ui-monospace, monospace" }
const STAGES = STACK_CONFIG.stages.length

type ChipSpot = { label: string; stage: number; w: number; tray: Rect; home: Rect }

type Scene = {
  route: SVGPathElement | null
  loop: SVGPathElement | null
  packet: SVGGElement | null
  trail: SVGPolylineElement | null
  nodes: (SVGRectElement | null)[]
  evalRect: SVGRectElement | null
  chips: (SVGGElement | null)[]
  branches: (SVGPathElement | null)[]
  dense: SVGPathElement | null
  sparse: SVGPathElement | null
  ranks: (SVGRectElement | null)[]
  loads: (SVGRectElement | null)[]
  dots: (SVGCircleElement | null)[]
  cite: SVGGElement | null
  tokens: (SVGRectElement | null)[]
  check: SVGPathElement | null
  stream: SVGPathElement | null
  rail: HTMLElement | null
  meter: HTMLElement | null
  panel: HTMLElement | null
}

function emptyScene(): Scene {
  return {
    route: null,
    loop: null,
    packet: null,
    trail: null,
    nodes: [],
    evalRect: null,
    chips: [],
    branches: [],
    dense: null,
    sparse: null,
    ranks: [],
    loads: [],
    dots: [],
    cite: null,
    tokens: [],
    check: null,
    stream: null,
    rail: null,
    meter: null,
    panel: null,
  }
}

function subscribeWide(onChange: () => void) {
  const media = window.matchMedia(STACK_CONFIG.wideQuery)
  media.addEventListener("change", onChange)
  return () => media.removeEventListener("change", onChange)
}

function useStackLayout(): StackLayout | null {
  const wide = useSyncExternalStore<boolean | null>(subscribeWide, () => window.matchMedia(STACK_CONFIG.wideQuery).matches, () => null)
  if (wide === null) return null
  return wide ? STACK_LAYOUTS.wide : STACK_LAYOUTS.tall
}

function chipSpots(layout: StackLayout): ChipSpot[] {
  const specs = STACK_CONFIG.stages.flatMap((stage, stageIndex) => stage.chips.map((label) => ({ label, stage: stageIndex })))
  const tray = flow(
    specs.map((spec) => spec.label),
    { x: layout.tray.x, y: layout.tray.y, w: layout.tray.w },
    layout.font.chip,
    layout.chipH,
    layout.chipGap,
  )
  const homes = new Map<string, Rect>()
  STACK_CONFIG.stages.forEach((stage, index) => {
    const area = index === STAGES - 1 ? layout.evalChipArea : layout.chipArea(layout.nodes[index])
    flow(stage.chips, area, layout.font.chip, layout.chipH, layout.chipGap).forEach((rect, label) => homes.set(label, rect))
  })
  return specs.map((spec) => ({
    ...spec,
    w: chipWidth(spec.label, layout.font.chip),
    tray: tray.get(spec.label) ?? { x: 0, y: 0, w: 0, h: 0 },
    home: homes.get(spec.label) ?? { x: 0, y: 0, w: 0, h: 0 },
  }))
}

function dimBranches(layout: StackLayout) {
  const node = layout.nodes[2]
  if (layout.axis === "x") {
    const x0 = node.x + 16
    const x1 = node.x + node.w - 18
    const y0 = node.y + 78
    return [24, 46].map((drop) => `M ${x0} ${y0} C ${x0 + 30} ${y0}, ${x0 + 38} ${y0 + drop}, ${x0 + 66} ${y0 + drop} H ${x1}`)
  }
  const x = node.x + 156
  const y = node.y + 28
  return [36, 72].map((shift) => `M ${x} ${y} C ${x + shift} ${y + 10}, ${x + shift} ${y + 26}, ${x + shift - 10} ${y + 42}`)
}

function pointAlong(route: SVGPathElement, loop: SVGPathElement, t: number) {
  const split = (STAGES - 1) / STAGES
  if (t < split) return route.getPointAtLength(route.getTotalLength() * (t / split))
  return loop.getPointAtLength(loop.getTotalLength() * ((t - split) / (1 - split)))
}

export function TheStack() {
  const layout = useStackLayout()
  const reduced = useReducedMotion()
  const trackRef = useRef<HTMLDivElement>(null)
  const scene = useRef<Scene>(emptyScene())
  const trail = useRef<{ x: number; y: number }[]>([])
  const hold = useRef<number | null>(null)
  const settle = useRef(false)
  const pinned = useRef(-1)
  const preview = useRef(-1)
  const drawRef = useRef<(progress: number) => void>(() => {})
  const [open, setOpen] = useState(-1)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const panelId = useId()
  const wide = layout?.name === "wide"
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: wide ? ["start start", "end end"] : ["start 88%", "end 18%"],
  })

  const chips = layout ? chipSpots(layout) : []

  function writePanel(index: number) {
    const panel = scene.current.panel
    if (!panel) return
    const stage = index >= 0 ? STACK_CONFIG.stages[index] : null
    const text = stage ? `${stage.title}. ${stage.detail}` : reduced ? STACK_CONFIG.labels.reduced : ""
    if (text && panel.textContent !== text) panel.textContent = text
  }

  function draw(progress: number) {
    const current = layout
    const { route, loop } = scene.current
    if (!current || !route || !loop) return
    const t = reduced ? 1 : hold.current !== null ? hold.current : progress
    const routeLength = route.getTotalLength()
    const loopLength = loop.getTotalLength()
    if (routeLength < 1 || loopLength < 1) return

    const point = pointAlong(route, loop, t)
    const history = trail.current
    const previous = history[history.length - 1]
    if (!previous || Math.hypot(previous.x - point.x, previous.y - point.y) > 48) history.length = 0
    if (!previous || Math.hypot(previous.x - point.x, previous.y - point.y) > 0.4) history.push({ x: point.x, y: point.y })
    if (history.length > 18) history.shift()
    scene.current.packet?.setAttribute("transform", `translate(${point.x.toFixed(1)} ${point.y.toFixed(1)})`)
    scene.current.trail?.setAttribute("points", history.map((spot) => `${spot.x.toFixed(1)},${spot.y.toFixed(1)}`).join(" "))

    const here = Math.min(STAGES - 1, Math.floor(t * STAGES))
    scene.current.nodes.forEach((node, index) => {
      const on = t >= (index + 0.12) / STAGES || preview.current === index || pinned.current === index
      node?.setAttribute("stroke", on ? C.accent : C.line)
      node?.setAttribute("stroke-width", index === here ? "1.75" : "1")
    })
    const evalOn = t >= (STAGES - 1 + 0.12) / STAGES || preview.current === STAGES - 1 || pinned.current === STAGES - 1
    scene.current.evalRect?.setAttribute("stroke", evalOn ? C.accent : C.line)

    chips.forEach((chip, index) => {
      const local = easeInOut(clamp01((t - chip.stage / STAGES) / 0.09))
      const group = scene.current.chips[index]
      if (!group) return
      const x = lerp(chip.tray.x, chip.home.x, local)
      const y = lerp(chip.tray.y, chip.home.y, local)
      group.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`)
      group.setAttribute("opacity", lerp(0.4, 1, local).toFixed(3))
      group.querySelector("rect")?.setAttribute("stroke", local > 0.95 ? C.accent : C.line)
    })

    const orch = clamp01((t - 2 / STAGES) / (1 / STAGES))
    scene.current.branches.forEach((branch) => branch?.setAttribute("stroke-opacity", (0.28 + 0.15 * orch).toFixed(3)))
    const found = clamp01((t - 3 / STAGES) / (1 / STAGES))
    scene.current.dense?.setAttribute("stroke-opacity", found.toFixed(3))
    scene.current.sparse?.setAttribute("stroke-opacity", found.toFixed(3))
    scene.current.ranks.forEach((rank, index) => {
      rank?.setAttribute("transform", `scale(${clamp01((found - index * 0.18) / 0.45).toFixed(3)} 1)`)
    })
    const infer = clamp01((t - 4 / STAGES) / (1 / STAGES))
    scene.current.loads.forEach((bar, index) => {
      const load = clamp01((infer - index * 0.15) / 0.55)
      bar?.setAttribute("transform", `scale(1 ${(load * 26).toFixed(2)})`)
    })
    const node = current.nodes[5]
    const spot = current.mini(node)
    const span = current.axis === "x" ? 108 : 96
    const phase = t < 5 / STAGES ? 0 : (t - 5 / STAGES) * STAGES
    scene.current.dots.forEach((dot, index) => {
      const shift = (phase + index / 3) % 1
      dot?.setAttribute("cx", (spot.x + shift * span).toFixed(1))
      dot?.setAttribute("cy", (spot.y + (current.axis === "x" ? 34 : 30)).toFixed(1))
      dot?.setAttribute("opacity", t >= 5 / STAGES ? "1" : "0.35")
    })
    const answer = clamp01((t - 6 / STAGES) / (1 / STAGES))
    scene.current.tokens.forEach((token, index) => token?.setAttribute("transform", `scale(${clamp01((answer - index * 0.2) / 0.35).toFixed(3)} 1)`))
    if (scene.current.cite) scene.current.cite.style.opacity = answer.toFixed(3)
    if (scene.current.stream) scene.current.stream.style.opacity = clamp01((t - 6 / STAGES) / 0.12).toFixed(3)
    if (scene.current.check) scene.current.check.style.opacity = clamp01((t - 7 / STAGES) / 0.08).toFixed(3)

    if (scene.current.rail) scene.current.rail.style.transform = `scaleX(${t.toFixed(4)})`
    scene.current.meter?.setAttribute("aria-valuenow", String(Math.round(t * 100)))

    if (preview.current < 0 && pinned.current < 0) writePanel(reduced ? -1 : here)
  }

  useEffect(() => {
    drawRef.current = draw
  })

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    if (settle.current) {
      if (value > 0.04) return
      settle.current = false
    }
    if (hold.current !== null || reduced) return
    drawRef.current(value)
  })

  useEffect(() => {
    if (reduced) hold.current = 1
    drawRef.current(scrollYProgress.get())
  }, [layout, reduced, scrollYProgress])

  function stageIndex(event: MouseEvent<HTMLButtonElement> | FocusEvent<HTMLButtonElement>) {
    return Number(event.currentTarget.dataset.index)
  }

  function showStageFromEvent(event: MouseEvent<HTMLButtonElement> | FocusEvent<HTMLButtonElement>) {
    const index = stageIndex(event)
    preview.current = index
    writePanel(index)
    drawRef.current(scrollYProgress.get())
  }

  function hideStage() {
    preview.current = -1
    if (pinned.current < 0) drawRef.current(scrollYProgress.get())
    else writePanel(pinned.current)
  }

  function toggleStage(event: MouseEvent<HTMLButtonElement>) {
    const index = stageIndex(event)
    const next = pinned.current === index ? -1 : index
    pinned.current = next
    setOpen(next)
    if (next >= 0) writePanel(next)
    else drawRef.current(scrollYProgress.get())
  }

  function moveStage(event: KeyboardEvent<HTMLButtonElement>) {
    const index = Number(event.currentTarget.dataset.index)
    const forward = event.key === "ArrowRight" || event.key === "ArrowDown"
    const back = event.key === "ArrowLeft" || event.key === "ArrowUp"
    if (!forward && !back) return
    event.preventDefault()
    buttons.current[(index + (forward ? 1 : STAGES - 1)) % STAGES]?.focus()
  }

  function replay() {
    if (reduced) return
    hold.current = null
    pinned.current = -1
    preview.current = -1
    setOpen(-1)
    settle.current = true
    trail.current = []
    drawRef.current(0)
    trackRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  function overview() {
    hold.current = 1
    settle.current = false
    trail.current = []
    drawRef.current(1)
  }

  const branches = layout ? dimBranches(layout) : []
  const retrieval = layout ? layout.mini(layout.nodes[3]) : { x: 0, y: 0 }
  const inference = layout ? layout.mini(layout.nodes[4]) : { x: 0, y: 0 }
  const answer = layout ? layout.mini(layout.nodes[6]) : { x: 0, y: 0 }
  const pin = Boolean(wide && !reduced)

  return (
    <div ref={trackRef} style={pin ? { height: STACK_CONFIG.pinHeight } : undefined}>
      <div className={pin ? "sticky top-4" : undefined}>
        <p className="sr-only">{STACK_CONFIG.labels.summary}</p>
        <div className="relative overflow-hidden rounded-3xl border border-line bg-[var(--well-stage)]">
          {layout ? (
            <svg viewBox={`0 0 ${layout.width} ${layout.height}`} className="block h-auto w-full" style={MONO} aria-hidden="true">
              <text x={layout.tray.label.x} y={layout.tray.label.y} fontSize={layout.font.mini} fill={C.muted}>
                {STACK_CONFIG.labels.tray}
              </text>
              {layout.nodes.map((node, index) => {
                const lines = wrapWords(STACK_CONFIG.stages[index].caption, layout.captionChars)
                return (
                  <g key={STACK_CONFIG.stages[index].title}>
                    <rect
                      ref={(element) => { scene.current.nodes[index] = element }}
                      x={node.x}
                      y={node.y}
                      width={node.w}
                      height={node.h}
                      rx={14}
                      fill={C.panel}
                      stroke={C.line}
                    />
                    <text x={layout.title(node).x} y={layout.title(node).y} fontSize={layout.font.title} fill={C.ink}>
                      {STACK_CONFIG.stages[index].title}
                    </text>
                    <text x={layout.caption(node).x} y={layout.caption(node).y} fontSize={layout.font.caption} fill={C.muted}>
                      {lines.map((line, lineIndex) => (
                        <tspan key={line} x={layout.caption(node).x} dy={lineIndex === 0 ? 0 : layout.captionLineH}>
                          {line}
                        </tspan>
                      ))}
                    </text>
                  </g>
                )
              })}

              <path d={layout.stream} fill="none" stroke={C.accent} strokeDasharray="4 5" strokeWidth={1.25} ref={(node) => { scene.current.stream = node }} style={{ opacity: 0 }} />
              <path d={layout.route} fill="none" stroke={C.muted} strokeWidth={1.25} ref={(node) => { scene.current.route = node }} />
              <path d={layout.loop} fill="none" stroke={C.muted} strokeWidth={1.25} ref={(node) => { scene.current.loop = node }} />
              {branches.map((d, index) => (
                <path key={index} d={d} fill="none" stroke={C.muted} strokeWidth={1.25} ref={(node) => { scene.current.branches[index] = node }} />
              ))}
              <polyline ref={(node) => { scene.current.trail = node }} fill="none" stroke={C.accent} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />

              <g>
                <rect x={retrieval.x} y={retrieval.y + 2} width={52} height={34} rx={4} fill="none" stroke={C.line} />
                <path ref={(node) => { scene.current.dense = node }} d={`M ${retrieval.x + 4} ${retrieval.y + 10} Q ${retrieval.x + 30} ${retrieval.y + 10}, ${retrieval.x + 48} ${retrieval.y + 22}`} fill="none" stroke={C.accent} strokeWidth={1.5} strokeOpacity={0} />
                <path ref={(node) => { scene.current.sparse = node }} d={`M ${retrieval.x + 4} ${retrieval.y + 28} Q ${retrieval.x + 30} ${retrieval.y + 28}, ${retrieval.x + 48} ${retrieval.y + 22}`} fill="none" stroke={C.muted} strokeWidth={1.5} strokeOpacity={0} />
                {[0, 1, 2].map((index) => (
                  <g key={index} transform={`translate(${retrieval.x + 60} ${retrieval.y + 6 + index * 12})`}>
                    <rect ref={(node) => { scene.current.ranks[index] = node }} width={46 - index * 10} height={5} rx={2} fill={index === 0 ? C.accent : C.muted} />
                  </g>
                ))}
              </g>

              {[0, 1, 2].map((index) => (
                <g key={index} transform={`translate(${inference.x + index * 32} ${inference.y})`}>
                  <rect width={26} height={36} rx={4} fill={C.stage} stroke={C.line} />
                  <g transform="translate(4 32)">
                    <rect ref={(node) => { scene.current.loads[index] = node }} y={-1} width={18} height={1} fill={C.accent} />
                  </g>
                  <text x={13} y={-4} textAnchor="middle" fontSize={layout.font.mini} fill={C.muted}>GPU</text>
                </g>
              ))}

              <g>
                {[0, 1, 2, 3].map((index) => (
                  <g key={index} transform={`translate(${answer.x} ${answer.y + 4 + index * 9})`}>
                    <rect ref={(node) => { scene.current.tokens[index] = node }} width={36 - index * 6} height={4} rx={2} fill={C.muted} />
                  </g>
                ))}
                <g ref={(node) => { scene.current.cite = node }} style={{ opacity: 0 }}>
                  <rect x={answer.x + 46} y={answer.y + 2} width={34} height={16} rx={8} fill={C.accent} />
                  <text x={answer.x + 63} y={answer.y + 13} textAnchor="middle" fontSize={layout.font.mini} fill="var(--hover-ink)">cite</text>
                </g>
              </g>

              {[0, 1, 2].map((index) => (
                <circle key={index} ref={(node) => { scene.current.dots[index] = node }} r={3.5} fill={C.accent} opacity={0.35} />
              ))}

              <g>
                <rect
                  ref={(node) => { scene.current.evalRect = node }}
                  x={layout.evalBand.x}
                  y={layout.evalBand.y}
                  width={layout.evalBand.w}
                  height={layout.evalBand.h}
                  rx={14}
                  fill={C.panel}
                  stroke={C.line}
                />
                <path
                  ref={(node) => { scene.current.check = node }}
                  d={`M ${layout.evalBand.x + 18} ${layout.evalTitle.y - 4} l 5 5 l 9 -10`}
                  fill="none"
                  stroke={C.accent}
                  strokeWidth={1.75}
                  style={{ opacity: 0 }}
                />
                <text x={layout.evalTitle.x} y={layout.evalTitle.y} fontSize={layout.font.title} fill={C.ink}>
                  {STACK_CONFIG.stages[7].title}
                </text>
                <text x={layout.evalCaption.x} y={layout.evalCaption.y} fontSize={layout.font.caption} fill={C.muted}>
                  {wrapWords(STACK_CONFIG.stages[7].caption, layout.evalChars).map((line, index) => (
                    <tspan key={line} x={layout.evalCaption.x} dy={index === 0 ? 0 : layout.captionLineH}>
                      {line}
                    </tspan>
                  ))}
                </text>
              </g>

              {chips.map((chip, index) => (
                <g key={chip.label} ref={(node) => { scene.current.chips[index] = node }} opacity={0.4}>
                  <rect width={chip.w} height={layout.chipH} rx={layout.chipH / 2} fill={C.stage} stroke={C.line} />
                  <text x={chip.w / 2} y={layout.chipH * 0.68} textAnchor="middle" fontSize={layout.font.chip} fill={C.ink}>
                    {chip.label}
                  </text>
                </g>
              ))}

              <g ref={(node) => { scene.current.packet = node }} style={{ willChange: "transform" }}>
                <circle r={7} fill="none" stroke={C.accent} strokeOpacity={0.45} />
                <circle r={3.2} fill={C.accent} />
              </g>
            </svg>
          ) : (
            <div className="aspect-[360/1500] md:aspect-[1240/404]" />
          )}

          {layout
            ? [...layout.nodes, layout.evalBand].map((rect, index) => (
                <button
                  key={STACK_CONFIG.stages[index].title}
                  ref={(node) => { buttons.current[index] = node }}
                  type="button"
                  data-index={index}
                  aria-expanded={open === index}
                  aria-controls={panelId}
                  className="absolute rounded-2xl focus-visible:outline-offset-[-3px]"
                  style={{
                    left: `${(rect.x / layout.width) * 100}%`,
                    top: `${(rect.y / layout.height) * 100}%`,
                    width: `${(rect.w / layout.width) * 100}%`,
                    height: `${(rect.h / layout.height) * 100}%`,
                  }}
                  onMouseEnter={showStageFromEvent}
                  onMouseLeave={hideStage}
                  onFocus={showStageFromEvent}
                  onBlur={hideStage}
                  onClick={toggleStage}
                  onKeyDown={moveStage}
                >
                  <span className="sr-only">
                    {STACK_CONFIG.stages[index].title}. {STACK_CONFIG.stages[index].caption}
                  </span>
                </button>
              ))
            : null}
        </div>

        <div
          ref={(node) => { scene.current.meter = node }}
          className="mt-4 h-px bg-[var(--line)]"
          role="progressbar"
          aria-label={STACK_CONFIG.labels.progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
        >
          <div ref={(node) => { scene.current.rail = node }} className="h-px origin-left bg-[var(--burgundy-bright)]" style={{ transform: "scaleX(0)" }} />
        </div>

        <div className="mt-4 flex flex-wrap items-start gap-3">
          <button type="button" className="btn-line font-mono text-xs disabled:opacity-40" onClick={replay} disabled={reduced}>
            {STACK_CONFIG.labels.replay}
          </button>
          <button type="button" className="btn-line font-mono text-xs" onClick={overview}>
            {STACK_CONFIG.labels.overview}
          </button>
          <p id={panelId} ref={(node) => { scene.current.panel = node }} className="min-h-[3rem] flex-1 basis-72 text-sm leading-snug text-muted" aria-live="polite">
            {reduced ? STACK_CONFIG.labels.reduced : STACK_CONFIG.labels.summary}
          </p>
        </div>
      </div>
    </div>
  )
}
