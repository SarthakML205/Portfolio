"use client"

import { useEffect, useRef } from "react"
import { useReducedMotion } from "@/components/useReducedMotion"

const RINGS = 28
const SPOKES = 32
const SAMPLES = 80
const THROAT = 0.12
const TILT = (32 * Math.PI) / 180
const TWIST = (5 * Math.PI) / 180
const COS = Math.cos(TILT)
const SIN = Math.sin(TILT)
const SIZE = 300
const ORIGIN_X = 400
const ORIGIN_Y = 214

const WORDS = [
  { text: "hello", spoke: 2 },
  { text: "help", spoke: 8 },
  { text: "where", spoke: 13 },
  { text: "how", spoke: 18 },
  { text: "please", spoke: 22 },
  { text: "thanks", spoke: 26 },
]

function round(value: number) {
  return Math.round(value * 100) / 100
}

function surface(progress: number) {
  const bowl = 0.62
  if (progress <= bowl) {
    const t = progress / bowl
    const collapse = Math.pow(t, 2.1)
    return {
      radius: 1 - (1 - THROAT) * collapse,
      depth: 0.72 * Math.pow(t, 1.8),
    }
  }
  const t = (progress - bowl) / (1 - bowl)
  return { radius: THROAT, depth: 0.72 + 1.35 * t }
}

function project(radius: number, angle: number, depth: number) {
  const x = radius * Math.cos(angle + depth * TWIST)
  const z = radius * Math.sin(angle + depth * TWIST)
  const y = -depth
  const y1 = y * COS - z * SIN
  const z1 = y * SIN + z * COS
  const persp = 5.4 / (5.4 - z1)
  return {
    x: ORIGIN_X + x * persp * SIZE,
    y: ORIGIN_Y + -y1 * persp * SIZE,
    z: z1,
  }
}

function ringPoints(index: number) {
  const { radius, depth } = surface(index / (RINGS - 1))
  return Array.from({ length: SAMPLES + 1 }, (_, step) => {
    const point = project(radius, (Math.PI * 2 * step) / SAMPLES, depth)
    return `${round(point.x)},${round(point.y)}`
  }).join(" ")
}

const RING_PATHS = Array.from({ length: RINGS }, (_, index) => ringPoints(index))

const SPOKE_LINES = Array.from({ length: SPOKES }, (_, spoke) => {
  const angle = (Math.PI * 2 * spoke) / SPOKES
  return Array.from({ length: RINGS - 1 }, (_, index) => {
    const from = surface(index / (RINGS - 1))
    const to = surface((index + 1) / (RINGS - 1))
    const start = project(from.radius, angle, from.depth)
    const end = project(to.radius, angle, to.depth)
    return {
      x1: round(start.x),
      y1: round(start.y),
      x2: round(end.x),
      y2: round(end.y),
      back: start.z + end.z < 0,
    }
  })
}).flat()

const MOUTH = project(0, 0, surface(1).depth)
const BOX = { x: round(MOUTH.x - 86), y: round(MOUTH.y + 6), w: 172, h: 62 }

function wordPose(spoke: number, progress: number) {
  const angle = (Math.PI * 2 * spoke) / SPOKES
  const bowlEnd = 0.7
  const tubeEnd = 0.9
  if (progress <= bowlEnd) {
    const along = (progress / bowlEnd) * 0.62
    const { radius, depth } = surface(along)
    const point = project(radius, angle, depth)
    return {
      x: point.x,
      y: point.y,
      size: 13 + radius * 4,
      opacity: progress < 0.04 ? progress / 0.04 : 1,
    }
  }
  if (progress <= tubeEnd) {
    const local = (progress - bowlEnd) / (tubeEnd - bowlEnd)
    const along = 0.62 + local * 0.38
    const { depth } = surface(along)
    const radius = THROAT * (1 - local * 0.82)
    const point = project(radius, angle, depth)
    return {
      x: point.x,
      y: point.y,
      size: 13 - local * 2,
      opacity: 1,
    }
  }
  const local = (progress - tubeEnd) / (1 - tubeEnd)
  const mouth = project(THROAT * 0.18, angle, surface(1).depth)
  const into = Math.min(local, 1)
  return {
    x: mouth.x + (BOX.x + BOX.w / 2 - mouth.x) * into,
    y: mouth.y + (BOX.y + 8 - mouth.y) * into,
    size: 12 - into * 2,
    opacity: into < 0.15 ? 1 : Math.max(0, 1 - (into - 0.15) / 0.45),
  }
}

export function GravityWell() {
  const words = useRef<(SVGTextElement | null)[]>([])
  const reduced = useReducedMotion()

  useEffect(() => {
    function place(index: number, progress: number) {
      const pose = wordPose(WORDS[index].spoke, progress)
      const node = words.current[index]
      if (!node) return
      node.setAttribute("x", pose.x.toFixed(1))
      node.setAttribute("y", pose.y.toFixed(1))
      node.setAttribute("font-size", pose.size.toFixed(1))
      node.setAttribute("opacity", pose.opacity.toFixed(2))
    }

    if (reduced) {
      WORDS.forEach((_, index) => place(index, 0.16 + index * 0.13))
      return
    }

    let frame = 0
    const started = performance.now()

    function tick(now: number) {
      WORDS.forEach((_, index) => {
        const cycle = ((now - started) / 9000 + index / WORDS.length) % 1
        const fall =
          cycle < 0.42
            ? 0.7 * (cycle / 0.42) ** 2
            : cycle < 0.78
              ? 0.7 + ((cycle - 0.42) / 0.36) * 0.2
              : 0.9 + ((cycle - 0.78) / 0.22) * 0.1
        place(index, fall)
      })
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [reduced])

  return (
    <svg className="shape-banner" viewBox="0 0 800 860" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {SPOKE_LINES.filter((line) => line.back).map((line) => (
        <line
          key={`b-${line.x1}-${line.y1}-${line.x2}`}
          x1={line.x1}
          y1={line.y1}
          x2={line.x2}
          y2={line.y2}
          stroke="var(--shape)"
          strokeOpacity="0.28"
          strokeWidth="1"
        />
      ))}
      {RING_PATHS.map((points, index) => (
        <polyline
          key={points}
          points={points}
          fill="none"
          stroke="var(--shape)"
          strokeOpacity={0.34 + (index / RINGS) * 0.5}
          strokeWidth="1.05"
        />
      ))}
      {SPOKE_LINES.filter((line) => !line.back).map((line) => (
        <line
          key={`f-${line.x1}-${line.y1}-${line.x2}`}
          x1={line.x1}
          y1={line.y1}
          x2={line.x2}
          y2={line.y2}
          stroke="var(--shape)"
          strokeOpacity="0.72"
          strokeWidth="1.05"
        />
      ))}
      <rect x={BOX.x + 6} y={BOX.y + 7} width={BOX.w} height={BOX.h} rx="12" fill="var(--well)" />
      <rect
        x={BOX.x}
        y={BOX.y}
        width={BOX.w}
        height={BOX.h}
        rx="12"
        fill="var(--card)"
        stroke="var(--shape)"
        strokeWidth="1.6"
      />
      <text
        x={BOX.x + BOX.w / 2}
        y={BOX.y + 26}
        textAnchor="middle"
        fill="var(--ink)"
        fontSize="16"
        style={{ fontFamily: "var(--font-mono), ui-monospace, monospace" }}
      >
        LLM
      </text>
      <text
        x={BOX.x + BOX.w / 2}
        y={BOX.y + 46}
        textAnchor="middle"
        fill="var(--burgundy-bright)"
        fontSize="12"
        style={{ fontFamily: "var(--font-mono), ui-monospace, monospace" }}
      >
        Qwen3-14B
      </text>
      {WORDS.map((word, index) => {
        const pose = wordPose(word.spoke, 0.08 + index * 0.08)
        return (
          <text
            key={word.text}
            ref={(node) => {
              words.current[index] = node
            }}
            x={round(pose.x)}
            y={round(pose.y)}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="var(--ink)"
            fontSize={round(pose.size)}
            opacity={round(pose.opacity)}
            style={{ fontFamily: "var(--font-mono), ui-monospace, monospace" }}
          >
            {word.text}
          </text>
        )
      })}
    </svg>
  )
}
