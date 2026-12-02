"use client"

import { useEffect, useRef } from "react"
import { useInView } from "@/components/useInView"
import { useReducedMotion } from "@/components/useReducedMotion"

const RINGS = 29
const SPOKES = 40
const R_MIN = 0.122
const POWER = 0.92
const DEPTH = 1.5
const TILT = (35 * Math.PI) / 180
const COS = Math.cos(TILT)
const SIN = Math.sin(TILT)
const CAM = 5.2
const SIZE = 356
const ORIGIN_X = 400
const ORIGIN_Y = 236
const LOOP_MS = 12500
const MONO = { fontFamily: "var(--font-mono), ui-monospace, monospace" }

const PROMPT = [
  { text: "hello", spoke: 22 },
  { text: "how", spoke: 25 },
  { text: "can", spoke: 28 },
  { text: "I", spoke: 32 },
  { text: "apply", spoke: 35 },
  { text: "please", spoke: 38 },
]

const REPLY = [
  { text: "Sure!", options: [["Sure!", 0.71], ["Hi!", 0.18], ["Yes,", 0.06]] },
  { text: "Here", options: [["Here", 0.64], ["These", 0.2], ["First", 0.09]] },
  { text: "are", options: [["are", 0.88], ["is", 0.07], ["were", 0.02]] },
  { text: "the", options: [["the", 0.81], ["three", 0.1], ["some", 0.05]] },
  { text: "steps.", options: [["steps.", 0.69], ["forms.", 0.17], ["details.", 0.08]] },
] as const

const WORD_START = 0.02
const WORD_GAP = 0.055
const BOWL_SPAN = 0.24
const HIDDEN_SPAN = 0.035
const EXIT_SPAN = 0.06
const DECODE_START = 0.66
const DECODE_SPAN = 0.05
const FADE_START = 0.965

function round(value: number) {
  return Math.round(value * 100) / 100
}

type MeridianPoint = { radius: number; depth: number; arc: number }

const MERIDIAN: MeridianPoint[] = (() => {
  const denom = R_MIN ** -POWER - 1
  const steps = 400
  const points: MeridianPoint[] = []
  let arc = 0
  for (let i = 0; i <= steps; i++) {
    const u = i / steps
    const radius = 1 - (1 - R_MIN) * u ** 0.72
    const depth = DEPTH * ((radius ** -POWER - 1) / denom)
    if (i > 0) {
      const prev = points[i - 1]
      arc += Math.hypot(radius - prev.radius, depth - prev.depth)
    }
    points.push({ radius, depth, arc })
  }
  return points
})()

const TOTAL_ARC = MERIDIAN[MERIDIAN.length - 1].arc

function surface(t: number) {
  const target = Math.max(0, Math.min(1, t)) * TOTAL_ARC
  for (let i = 1; i < MERIDIAN.length; i++) {
    if (MERIDIAN[i].arc >= target) {
      const prev = MERIDIAN[i - 1]
      const next = MERIDIAN[i]
      const f = (target - prev.arc) / Math.max(next.arc - prev.arc, 1e-9)
      return {
        radius: prev.radius + (next.radius - prev.radius) * f,
        depth: prev.depth + (next.depth - prev.depth) * f,
      }
    }
  }
  const last = MERIDIAN[MERIDIAN.length - 1]
  return { radius: last.radius, depth: last.depth }
}

function project(radius: number, angle: number, depth: number) {
  const x = radius * Math.cos(angle)
  const z = radius * Math.sin(angle)
  const y = -depth
  const y1 = y * COS - z * SIN
  const z1 = y * SIN + z * COS
  const persp = CAM / (CAM - z1)
  return {
    x: ORIGIN_X + x * persp * SIZE,
    y: ORIGIN_Y + -y1 * persp * SIZE,
    z: z1,
  }
}

type Quad = { id: string; points: string; z: number; ring: number; spoke: number }

const { BACK_QUADS, FRONT_QUADS } = (() => {
  const grid = Array.from({ length: RINGS }, (_, i) => {
    const { radius, depth } = surface(i / (RINGS - 1))
    return Array.from({ length: SPOKES }, (_, j) => project(radius, (Math.PI * 2 * j) / SPOKES, depth))
  })

  const quads: Quad[] = []
  for (let i = 0; i < RINGS - 1; i++) {
    for (let j = 0; j < SPOKES; j++) {
      const j2 = (j + 1) % SPOKES
      const p00 = grid[i][j]
      const p01 = grid[i][j2]
      const p11 = grid[i + 1][j2]
      const p10 = grid[i + 1][j]
      quads.push({
        id: `${i}-${j}`,
        points: `${round(p00.x)},${round(p00.y)} ${round(p01.x)},${round(p01.y)} ${round(p11.x)},${round(p11.y)} ${round(p10.x)},${round(p10.y)}`,
        z: round((p00.z + p01.z + p11.z + p10.z) * 0.25),
        ring: i,
        spoke: j,
      })
    }
  }
  quads.sort((a, b) => a.z - b.z || a.ring - b.ring || a.spoke - b.spoke)

  return {
    BACK_QUADS: quads.filter((quad) => quad.z < 0),
    FRONT_QUADS: quads.filter((quad) => quad.z >= 0),
  }
})()

const SPOUT_BOTTOM = project(R_MIN, Math.PI / 2, DEPTH)
const BOX = { x: ORIGIN_X - 96, y: round(SPOUT_BOTTOM.y + 58), w: 192, h: 68 }

const REPLY_SIZE = 26
const REPLY_CHAR = REPLY_SIZE * 0.6
const REPLY_Y = round(BOX.y + BOX.h + 50)
const OPTION_SIZE = 16
const OPTION_ROW = 22
const OPTION_BAR = 64

const REPLY_X = (() => {
  const total = REPLY.reduce((sum, token) => sum + token.text.length, 0) + REPLY.length - 1
  let cursor = ORIGIN_X - (total * REPLY_CHAR) / 2
  return REPLY.map((token) => {
    const x = cursor
    cursor += (token.text.length + 1) * REPLY_CHAR
    return round(x)
  })
})()

const REPLY_END = round(REPLY_X[REPLY.length - 1] + REPLY[REPLY.length - 1].text.length * REPLY_CHAR + 4)

type Pose = { x: number; y: number; size: number; opacity: number }

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value))
}

function bowlPose(index: number, u: number): Pose {
  const angle = (Math.PI * 2 * PROMPT[index].spoke) / SPOKES
  const local = (u - (WORD_START + index * WORD_GAP)) / BOWL_SPAN
  if (local < 0 || local > 1) {
    const rim = project(1, angle, 0)
    return { x: rim.x, y: rim.y, size: 17, opacity: 0 }
  }
  const { radius, depth } = surface(0.62 * local ** 1.65)
  const point = project(radius, angle, depth)
  const fadeIn = clamp01(local / 0.1)
  const fadeOut = clamp01((1 - local) / 0.12)
  return { x: point.x, y: point.y, size: 12 + radius * 7, opacity: fadeIn * fadeOut }
}

function exitPose(index: number, u: number): Pose {
  const start = WORD_START + index * WORD_GAP + BOWL_SPAN + HIDDEN_SPAN
  const local = (u - start) / EXIT_SPAN
  const top = SPOUT_BOTTOM.y + 6
  if (local < 0 || local > 1) return { x: ORIGIN_X, y: top, size: 13, opacity: 0 }
  const fall = local ** 1.4
  const angle = (Math.PI * 2 * PROMPT[index].spoke) / SPOKES
  return {
    x: ORIGIN_X + Math.cos(angle) * 12 * (1 - local),
    y: top + (BOX.y + 4 - top) * fall,
    size: 13 - local * 2,
    opacity: clamp01(local / 0.15) * clamp01((1 - local) / 0.25),
  }
}

type Frame = {
  bowl: Pose[]
  exit: Pose[]
  reply: number[]
  slot: number
  optionReveal: number
  optionFade: number
  caret: { x: number; opacity: number }
  intake: number
}

function frameAt(u: number, settled: boolean): Frame {
  const bowl = PROMPT.map((_, index) => bowlPose(index, u))
  const exit = PROMPT.map((_, index) => exitPose(index, u))
  const fade = settled ? 1 : clamp01((1 - u) / (1 - FADE_START))

  const reply = REPLY.map((_, index) => {
    const lock = DECODE_START + (index + 0.65) * DECODE_SPAN
    return clamp01((u - lock) / (DECODE_SPAN * 0.3)) * fade
  })

  const decoding = (u - DECODE_START) / DECODE_SPAN
  const slot = Math.max(0, Math.min(REPLY.length - 1, Math.floor(decoding)))
  const local = decoding - slot
  const active = decoding >= 0 && decoding < REPLY.length
  const optionReveal = active ? clamp01(local / 0.4) : decoding >= REPLY.length ? 1 : 0
  const optionFade = active ? clamp01((1 - local) / 0.3) : decoding >= REPLY.length ? (settled ? 1 : 0) : 0

  const written = reply.filter((value) => value > 0.5).length
  const caretX = written === 0 ? REPLY_X[0] : REPLY_X[written - 1] + REPLY[written - 1].text.length * REPLY_CHAR + 4
  const caretOn = decoding >= -0.4 && decoding < REPLY.length + 0.4 && Math.floor(u * 90) % 2 === 0

  let intake = 0
  PROMPT.forEach((_, index) => {
    const pose = exit[index]
    if (pose.opacity > 0 && pose.y > BOX.y - 30) intake = Math.max(intake, 1 - (BOX.y + 4 - pose.y) / 34)
  })

  return {
    bowl,
    exit,
    reply,
    slot,
    optionReveal,
    optionFade,
    caret: { x: settled ? REPLY_END : caretX, opacity: settled ? 0 : caretOn ? fade : 0 },
    intake: Math.max(intake, active ? 0.55 : 0),
  }
}

const STILL = (() => {
  const frame = frameAt(0.93, true)
  const stillAt = [0.25, 0.55, 0.82, -1, -1, -1]
  frame.bowl = stillAt.map((local, index) => bowlPose(index, WORD_START + index * WORD_GAP + local * BOWL_SPAN))
  frame.slot = REPLY.length - 1
  return frame
})()

function optionY(row: number) {
  return round(REPLY_Y + 30 + row * OPTION_ROW)
}

export function GravityWell() {
  const svgRef = useRef<SVGSVGElement>(null)
  const bowlRefs = useRef<(SVGTextElement | null)[]>([])
  const exitRefs = useRef<(SVGTextElement | null)[]>([])
  const replyRefs = useRef<(SVGTextElement | null)[]>([])
  const optionTextRefs = useRef<(SVGTextElement | null)[]>([])
  const optionBarRefs = useRef<(SVGRectElement | null)[]>([])
  const optionGroupRef = useRef<SVGGElement>(null)
  const caretRef = useRef<SVGRectElement>(null)
  const intakeRef = useRef<SVGLineElement>(null)
  const elapsed = useRef(0)
  const reduced = useReducedMotion()
  const inView = useInView(svgRef)

  useEffect(() => {
    function applyPose(node: SVGTextElement | null, pose: Pose) {
      if (!node) return
      node.setAttribute("x", pose.x.toFixed(1))
      node.setAttribute("y", pose.y.toFixed(1))
      node.setAttribute("font-size", pose.size.toFixed(1))
      node.setAttribute("opacity", pose.opacity.toFixed(2))
    }

    function render(frame: Frame) {
      frame.bowl.forEach((pose, index) => applyPose(bowlRefs.current[index], pose))
      frame.exit.forEach((pose, index) => applyPose(exitRefs.current[index], pose))
      frame.reply.forEach((value, index) => replyRefs.current[index]?.setAttribute("opacity", value.toFixed(2)))

      const token = REPLY[frame.slot]
      optionGroupRef.current?.setAttribute("transform", `translate(${REPLY_X[frame.slot]} 0)`)
      optionGroupRef.current?.setAttribute("opacity", (frame.optionReveal > 0 ? frame.optionFade : 0).toFixed(2))
      token.options.forEach(([label, probability], row) => {
        const text = optionTextRefs.current[row]
        if (text && text.textContent !== label) text.textContent = label
        optionBarRefs.current[row]?.setAttribute("width", (probability * OPTION_BAR * frame.optionReveal).toFixed(1))
      })

      caretRef.current?.setAttribute("x", frame.caret.x.toFixed(1))
      caretRef.current?.setAttribute("opacity", frame.caret.opacity.toFixed(2))
      intakeRef.current?.setAttribute("opacity", (0.25 + frame.intake * 0.75).toFixed(2))
    }

    if (reduced) {
      render(STILL)
      return
    }
    if (!inView) return

    let frame = 0
    const started = performance.now() - elapsed.current

    function tick(now: number) {
      elapsed.current = now - started
      render(frameAt((elapsed.current % LOOP_MS) / LOOP_MS, false))
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [reduced, inView])

  const lastOptions = REPLY[STILL.slot].options

  return (
    <svg ref={svgRef} className="shape-banner" viewBox="0 0 800 920" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <g fill="var(--well-fill)" stroke="var(--well-stroke)" strokeWidth="0.85" strokeLinejoin="round">
        {BACK_QUADS.map((quad) => (
          <polygon key={quad.id} points={quad.points} />
        ))}
      </g>

      <g>
        {PROMPT.map((word, index) => {
          const pose = STILL.bowl[index]
          return (
            <text
              key={`bowl-${word.text}`}
              ref={(node) => {
                bowlRefs.current[index] = node
              }}
              x={round(pose.x)}
              y={round(pose.y)}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="var(--shape)"
              stroke="var(--well-stage)"
              strokeWidth="4"
              strokeLinejoin="round"
              paintOrder="stroke"
              fontSize={round(pose.size)}
              opacity={round(pose.opacity)}
              style={MONO}
            >
              {word.text}
            </text>
          )
        })}
      </g>

      <g fill="var(--well-fill)" stroke="var(--well-stroke)" strokeWidth="0.85" strokeLinejoin="round">
        {FRONT_QUADS.map((quad) => (
          <polygon key={quad.id} points={quad.points} />
        ))}
      </g>

      <rect x={BOX.x + 6} y={BOX.y + 7} width={BOX.w} height={BOX.h} rx="14" fill="var(--well)" />
      <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} rx="14" fill="var(--card)" stroke="var(--well-stroke)" strokeWidth="1.2" />
      <line
        ref={intakeRef}
        x1={BOX.x + 48}
        y1={BOX.y + 1}
        x2={BOX.x + BOX.w - 48}
        y2={BOX.y + 1}
        stroke="var(--shape)"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.6"
      />
      <text x={ORIGIN_X} y={BOX.y + 29} textAnchor="middle" fill="var(--ink)" fontSize="17" style={MONO}>
        LLM
      </text>
      <text x={ORIGIN_X} y={BOX.y + 50} textAnchor="middle" fill="var(--burgundy-bright)" fontSize="12.5" style={MONO}>
        Qwen3-14B
      </text>

      <g>
        {PROMPT.map((word, index) => (
          <text
            key={`exit-${word.text}`}
            ref={(node) => {
              exitRefs.current[index] = node
            }}
            x={ORIGIN_X}
            y={round(SPOUT_BOTTOM.y + 6)}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="var(--shape)"
            stroke="var(--well-stage)"
            strokeWidth="4"
            strokeLinejoin="round"
            paintOrder="stroke"
            fontSize="13"
            opacity="0"
            style={MONO}
          >
            {word.text}
          </text>
        ))}
      </g>

      <g>
        {REPLY.map((token, index) => (
          <text
            key={`reply-${token.text}`}
            ref={(node) => {
              replyRefs.current[index] = node
            }}
            x={REPLY_X[index]}
            y={REPLY_Y}
            fill="var(--ink)"
            fontSize={REPLY_SIZE}
            opacity={STILL.reply[index]}
            style={MONO}
          >
            {token.text}
          </text>
        ))}
        <rect
          ref={caretRef}
          x={REPLY_END}
          y={REPLY_Y - REPLY_SIZE * 0.78}
          width="3"
          height={round(REPLY_SIZE * 0.95)}
          fill="var(--shape)"
          opacity="0"
        />
      </g>

      <g ref={optionGroupRef} transform={`translate(${REPLY_X[STILL.slot]} 0)`} opacity="1">
        <line x1="0" y1={REPLY_Y + 10} x2="0" y2={optionY(2) + 4} stroke="var(--well-stroke)" strokeOpacity="0.5" />
        {lastOptions.map(([label, probability], row) => (
          <g key={row}>
            <text
              ref={(node) => {
                optionTextRefs.current[row] = node
              }}
              x="10"
              y={optionY(row)}
              fill={row === 0 ? "var(--shape)" : "var(--muted)"}
              fontSize={OPTION_SIZE}
              style={MONO}
            >
              {label}
            </text>
            <rect x="112" y={optionY(row) - 10} width={OPTION_BAR} height="8" rx="4" fill="var(--well-stroke)" opacity="0.18" />
            <rect
              ref={(node) => {
                optionBarRefs.current[row] = node
              }}
              x="112"
              y={optionY(row) - 10}
              width={round(probability * OPTION_BAR)}
              height="8"
              rx="4"
              fill={row === 0 ? "var(--shape)" : "var(--muted)"}
              opacity={row === 0 ? 1 : 0.6}
            />
          </g>
        ))}
      </g>
    </svg>
  )
}
