"use client"

import { useEffect, useRef } from "react"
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
const ORIGIN_Y = 248

const WORDS = [
  { text: "hello", spoke: 22 },
  { text: "where", spoke: 25 },
  { text: "help", spoke: 28 },
  { text: "how", spoke: 32 },
  { text: "please", spoke: 35 },
  { text: "thanks", spoke: 38 },
]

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
  const clamped = Math.max(0, Math.min(1, t))
  const target = clamped * TOTAL_ARC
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
    return Array.from({ length: SPOKES }, (_, j) =>
      project(radius, (Math.PI * 2 * j) / SPOKES, depth),
    )
  })

  const quads: Quad[] = []
  for (let i = 0; i < RINGS - 1; i++) {
    for (let j = 0; j < SPOKES; j++) {
      const j2 = (j + 1) % SPOKES
      const p00 = grid[i][j]
      const p01 = grid[i][j2]
      const p11 = grid[i + 1][j2]
      const p10 = grid[i + 1][j]
      const z = round((p00.z + p01.z + p11.z + p10.z) * 0.25)
      quads.push({
        id: `${i}-${j}`,
        points: `${round(p00.x)},${round(p00.y)} ${round(p01.x)},${round(p01.y)} ${round(p11.x)},${round(p11.y)} ${round(p10.x)},${round(p10.y)}`,
        z,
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
const BOX = {
  x: round(ORIGIN_X - 96),
  y: round(SPOUT_BOTTOM.y + 88),
  w: 192,
  h: 72,
}

type Pose = { x: number; y: number; size: number; opacity: number }

function bowlPose(spoke: number, cycle: number): Pose {
  const angle = (Math.PI * 2 * spoke) / SPOKES
  if (cycle >= 0.58) {
    const end = project(R_MIN, angle, DEPTH * 0.5)
    return { x: end.x, y: end.y, size: 10, opacity: 0 }
  }
  const local = cycle / 0.58
  const along = 0.62 * local ** 1.65
  const { radius, depth } = surface(along)
  const point = project(radius, angle, depth)
  const fadeIn = cycle < 0.06 ? cycle / 0.06 : 1
  const fadeOut = cycle > 0.52 ? Math.max(0, 1 - (cycle - 0.52) / 0.06) : 1
  return {
    x: point.x,
    y: point.y,
    size: 10.5 + radius * 6.5,
    opacity: fadeIn * fadeOut,
  }
}

function exitPose(spoke: number, cycle: number): Pose {
  if (cycle < 0.68) {
    return { x: ORIGIN_X, y: SPOUT_BOTTOM.y + 4, size: 12, opacity: 0 }
  }
  const local = (cycle - 0.68) / 0.32
  const fall = local ** 1.3
  const angle = (Math.PI * 2 * spoke) / SPOKES
  const spread = Math.cos(angle) * 14 * (1 - local * 0.8)
  const startY = SPOUT_BOTTOM.y + 6
  const endY = BOX.y + 6
  const fadeIn = local < 0.14 ? local / 0.14 : 1
  const fadeOut = local > 0.78 ? Math.max(0, 1 - (local - 0.78) / 0.22) : 1
  return {
    x: ORIGIN_X + spread,
    y: startY + (endY - startY) * fall,
    size: 12.5 - local * 1.5,
    opacity: fadeIn * fadeOut,
  }
}

const STATIC_CYCLES = [0.1, 0.24, 0.38, 0.49, 0.79, 0.91]

export function GravityWell() {
  const bowlRefs = useRef<(SVGTextElement | null)[]>([])
  const exitRefs = useRef<(SVGTextElement | null)[]>([])
  const intakeRef = useRef<SVGLineElement | null>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    function applyPose(node: SVGTextElement | null, pose: Pose) {
      if (!node) return
      node.setAttribute("x", pose.x.toFixed(1))
      node.setAttribute("y", pose.y.toFixed(1))
      node.setAttribute("font-size", pose.size.toFixed(1))
      node.setAttribute("opacity", pose.opacity.toFixed(2))
    }

    function render(cycles: number[]) {
      let pulse = 0
      cycles.forEach((cycle, index) => {
        const spoke = WORDS[index].spoke
        applyPose(bowlRefs.current[index], bowlPose(spoke, cycle))
        applyPose(exitRefs.current[index], exitPose(spoke, cycle))
        if (cycle >= 0.88 && cycle <= 1) {
          const local = (cycle - 0.88) / 0.12
          pulse = Math.max(pulse, Math.sin(local * Math.PI))
        }
      })
      intakeRef.current?.setAttribute("opacity", (0.25 + pulse * 0.75).toFixed(2))
    }

    if (reduced) {
      render(STATIC_CYCLES)
      return
    }

    let frame = 0
    const started = performance.now()

    function tick(now: number) {
      const base = (now - started) / 8400
      const cycles = WORDS.map((_, index) => (base + index / WORDS.length) % 1)
      render(cycles)
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [reduced])

  return (
    <svg className="shape-banner" viewBox="0 0 800 880" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <g
        fill="var(--well-fill)"
        stroke="var(--well-stroke)"
        strokeWidth="0.85"
        strokeLinejoin="round"
      >
        {BACK_QUADS.map((quad) => (
          <polygon key={quad.id} points={quad.points} />
        ))}
      </g>

      <g>
        {WORDS.map((word, index) => {
          const pose = bowlPose(word.spoke, STATIC_CYCLES[index])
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
              style={{ fontFamily: "var(--font-mono), ui-monospace, monospace" }}
            >
              {word.text}
            </text>
          )
        })}
      </g>

      <g
        fill="var(--well-fill)"
        stroke="var(--well-stroke)"
        strokeWidth="0.85"
        strokeLinejoin="round"
      >
        {FRONT_QUADS.map((quad) => (
          <polygon key={quad.id} points={quad.points} />
        ))}
      </g>

      <rect x={BOX.x + 6} y={BOX.y + 7} width={BOX.w} height={BOX.h} rx="14" fill="var(--well)" />
      <rect
        x={BOX.x}
        y={BOX.y}
        width={BOX.w}
        height={BOX.h}
        rx="14"
        fill="var(--card)"
        stroke="var(--well-stroke)"
        strokeWidth="1.2"
      />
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
      <text
        x={BOX.x + BOX.w / 2}
        y={BOX.y + 30}
        textAnchor="middle"
        fill="var(--ink)"
        fontSize="17"
        style={{ fontFamily: "var(--font-mono), ui-monospace, monospace" }}
      >
        LLM
      </text>
      <text
        x={BOX.x + BOX.w / 2}
        y={BOX.y + 52}
        textAnchor="middle"
        fill="var(--burgundy-bright)"
        fontSize="12.5"
        style={{ fontFamily: "var(--font-mono), ui-monospace, monospace" }}
      >
        Qwen3-14B
      </text>

      <g>
        {WORDS.map((word, index) => {
          const pose = exitPose(word.spoke, STATIC_CYCLES[index])
          return (
            <text
              key={`exit-${word.text}`}
              ref={(node) => {
                exitRefs.current[index] = node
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
              style={{ fontFamily: "var(--font-mono), ui-monospace, monospace" }}
            >
              {word.text}
            </text>
          )
        })}
      </g>
    </svg>
  )
}
