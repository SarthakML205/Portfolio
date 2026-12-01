"use client"

import { useEffect, useRef } from "react"
import { useReducedMotion } from "@/components/useReducedMotion"

const CX = 400
const CY = 268
const RINGS = 16
const SPOKES = 22
const OUTER_X = 348
const OUTER_Y = 148
const INNER_X = 16
const INNER_Y = 7
const TOKEN_SPOKES = [1, 4, 7, 10, 13, 16, 19, 21]

function round(value: number) {
  return Math.round(value * 100) / 100
}

function spokeAngle(index: number) {
  return (Math.PI * 2 * index) / SPOKES - Math.PI / 2
}

function ringScale(index: number) {
  const t = index / (RINGS - 1)
  return Math.pow(1 - t, 1.7)
}

const RINGS_GEOM = Array.from({ length: RINGS }, (_, index) => {
  const scale = ringScale(index)
  return {
    rx: round(INNER_X + (OUTER_X - INNER_X) * scale),
    ry: round(INNER_Y + (OUTER_Y - INNER_Y) * scale),
  }
})

const SPOKE_LINES = Array.from({ length: SPOKES }, (_, index) => {
  const angle = spokeAngle(index)
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  return {
    x1: round(CX + OUTER_X * cos),
    y1: round(CY + OUTER_Y * sin),
    x2: round(CX + INNER_X * cos),
    y2: round(CY + INNER_Y * sin),
  }
})

function tokenPose(spoke: number, fall: number) {
  const angle = spokeAngle(spoke)
  const rx = OUTER_X + (INNER_X - OUTER_X) * fall
  const ry = OUTER_Y + (INNER_Y - OUTER_Y) * fall
  return {
    x: CX + rx * Math.cos(angle),
    y: CY + ry * Math.sin(angle),
    rot: (angle * 180) / Math.PI,
    scale: 1 - fall * 0.62,
  }
}

export function GravityWell() {
  const lines = useRef<(SVGLineElement | null)[]>([])
  const marks = useRef<(SVGRectElement | null)[]>([])
  const reduced = useReducedMotion()

  useEffect(() => {
    function place(spoke: number, fall: number, opacity: number) {
      const pose = tokenPose(spoke, fall)
      const mark = marks.current[spoke]
      if (!mark) return
      mark.setAttribute(
        "transform",
        `translate(${pose.x.toFixed(1)} ${pose.y.toFixed(1)}) rotate(${pose.rot.toFixed(1)}) scale(${pose.scale.toFixed(2)})`,
      )
      mark.setAttribute("opacity", opacity.toFixed(2))
    }

    if (reduced) {
      TOKEN_SPOKES.forEach((spoke, index) => place(spoke, 0.18 + (index % 3) * 0.22, 1))
      return
    }

    let frame = 0
    const started = performance.now()

    function tick(now: number) {
      const glow = new Array<number>(SPOKES).fill(0.34)
      TOKEN_SPOKES.forEach((spoke, index) => {
        const cycle = ((now - started) / 5400 + index / TOKEN_SPOKES.length) % 1
        const fall = cycle ** 1.25
        const visible = cycle > 0.02 && cycle < 0.9
        place(spoke, fall, visible ? 1 - fall * 0.35 : 0)
        if (visible) glow[spoke] = Math.min(1, glow[spoke] + (1 - fall) * 0.7)
      })
      glow.forEach((opacity, index) => {
        lines.current[index]?.setAttribute("stroke-opacity", opacity.toFixed(2))
      })
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [reduced])

  return (
    <svg className="shape-banner" viewBox="0 0 800 520" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {SPOKE_LINES.map((spoke, index) => (
        <line
          key={`${spoke.x1}-${spoke.y1}`}
          ref={(node) => {
            lines.current[index] = node
          }}
          x1={spoke.x1}
          y1={spoke.y1}
          x2={spoke.x2}
          y2={spoke.y2}
          stroke="var(--shape)"
          strokeOpacity="0.34"
          strokeWidth="1"
        />
      ))}
      {RINGS_GEOM.map((ring) => (
        <ellipse
          key={`${ring.rx}-${ring.ry}`}
          cx={CX}
          cy={CY}
          rx={ring.rx}
          ry={ring.ry}
          fill="none"
          stroke="var(--shape)"
          strokeOpacity="0.72"
          strokeWidth="1.15"
        />
      ))}
      <ellipse cx={CX} cy={CY} rx={INNER_X + 8} ry={INNER_Y + 3.5} fill="var(--well)" stroke="var(--shape)" strokeWidth="1.5" />
      {TOKEN_SPOKES.map((spoke) => {
        const pose = tokenPose(spoke, 0)
        return (
          <rect
            key={spoke}
            ref={(node) => {
              marks.current[spoke] = node
            }}
            x={-8}
            y={-2.1}
            width={16}
            height={4.2}
            rx={1.4}
            fill="var(--shape)"
            transform={`translate(${round(pose.x)} ${round(pose.y)}) rotate(${round(pose.rot)})`}
          />
        )
      })}
    </svg>
  )
}
