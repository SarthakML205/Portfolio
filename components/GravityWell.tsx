"use client"

import { useEffect, useRef } from "react"
import { useReducedMotion } from "@/components/useReducedMotion"

const CX = 400
const CY = 268
const RINGS = 18
const ARMS = 16
const OUTER_X = 322
const OUTER_Y = 126
const INNER_X = 36
const INNER_Y = 15
const TWIST = 0.95

const WORDS = ["query", "context", "token", "embed", "retrieve", "agent", "rank", "answer"]

function round(value: number) {
  return Math.round(value * 100) / 100
}

function depthScale(t: number) {
  return Math.pow(1 - t, 1.45)
}

function armAngle(index: number) {
  return (Math.PI * 2 * index) / ARMS - Math.PI / 2
}

function tunnelPoint(t: number, angle: number) {
  const scale = depthScale(t)
  const turned = angle + t * TWIST
  return {
    x: CX + (INNER_X + (OUTER_X - INNER_X) * scale) * Math.cos(turned),
    y: CY + (INNER_Y + (OUTER_Y - INNER_Y) * scale) * Math.sin(turned),
    scale,
  }
}

const RING_GEOM = Array.from({ length: RINGS }, (_, index) => {
  const scale = depthScale(index / (RINGS - 1))
  return {
    rx: round(INNER_X + (OUTER_X - INNER_X) * scale),
    ry: round(INNER_Y + (OUTER_Y - INNER_Y) * scale),
    opacity: round(0.22 + (1 - scale) * 0.55),
  }
})

const ARM_PATHS = Array.from({ length: ARMS }, (_, index) => {
  const angle = armAngle(index)
  const commands: string[] = []
  for (let step = 0; step <= 10; step += 1) {
    const point = tunnelPoint(step / 10, angle)
    const x = round(point.x)
    const y = round(point.y)
    commands.push(`${step === 0 ? "M" : "L"}${x} ${y}`)
  }
  return commands.join(" ")
})

function wordPose(index: number, fall: number) {
  const point = tunnelPoint(fall, armAngle(index * 2))
  const visible = fall > 0.03 && fall < 0.93
  return {
    x: point.x,
    y: point.y,
    size: 7 + 15 * point.scale,
    opacity: visible ? 0.45 + point.scale * 0.55 : 0,
  }
}

export function GravityWell() {
  const words = useRef<(SVGTextElement | null)[]>([])
  const reduced = useReducedMotion()

  useEffect(() => {
    function place(index: number, fall: number) {
      const pose = wordPose(index, fall)
      const node = words.current[index]
      if (!node) return
      node.setAttribute("x", pose.x.toFixed(1))
      node.setAttribute("y", pose.y.toFixed(1))
      node.setAttribute("font-size", pose.size.toFixed(1))
      node.setAttribute("opacity", pose.opacity.toFixed(2))
    }

    if (reduced) {
      WORDS.forEach((_, index) => place(index, 0.12 + (index % 4) * 0.18))
      return
    }

    let frame = 0
    const started = performance.now()

    function tick(now: number) {
      WORDS.forEach((_, index) => {
        const cycle = ((now - started) / 6200 + index / WORDS.length) % 1
        place(index, cycle ** 1.2)
      })
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [reduced])

  return (
    <svg className="shape-banner" viewBox="0 0 800 520" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {ARM_PATHS.map((path) => (
        <path key={path} d={path} fill="none" stroke="var(--shape)" strokeOpacity="0.28" strokeWidth="1" />
      ))}
      {RING_GEOM.map((ring) => (
        <ellipse
          key={`${ring.rx}-${ring.ry}`}
          cx={CX}
          cy={CY}
          rx={ring.rx}
          ry={ring.ry}
          fill="none"
          stroke="var(--shape)"
          strokeOpacity={ring.opacity}
          strokeWidth="1.2"
        />
      ))}
      <ellipse cx={CX} cy={CY} rx={INNER_X + 10} ry={INNER_Y + 5} fill="var(--well)" stroke="var(--shape)" strokeWidth="1.6" />
      {WORDS.map((word, index) => {
        const pose = wordPose(index, 0.02)
        return (
          <text
            key={word}
            ref={(node) => {
              words.current[index] = node
            }}
            x={round(pose.x)}
            y={round(pose.y)}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="var(--shape)"
            fontSize={round(pose.size)}
            style={{ fontFamily: "var(--font-mono), ui-monospace, monospace" }}
          >
            {word}
          </text>
        )
      })}
    </svg>
  )
}
