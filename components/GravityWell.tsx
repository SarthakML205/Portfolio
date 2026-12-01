"use client"

import { useEffect, useRef, useSyncExternalStore } from "react"

const CX = 400
const CY = 268
const RINGS = 16
const SPOKES = 22
const OUTER_X = 348
const OUTER_Y = 148
const INNER_X = 16
const INNER_Y = 7

const START = { x: 134, y: 173 }
const C1 = { x: 210, y: 196 }
const C2 = { x: 312, y: 232 }
const END = { x: CX, y: CY }

function round(value: number) {
  return Math.round(value * 100) / 100
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)")
  media.addEventListener("change", onChange)
  return () => media.removeEventListener("change", onChange)
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function ringScale(index: number) {
  const t = index / (RINGS - 1)
  return Math.pow(1 - t, 1.7)
}

function point(t: number) {
  const u = 1 - t
  return {
    x: u ** 3 * START.x + 3 * u ** 2 * t * C1.x + 3 * u * t ** 2 * C2.x + t ** 3 * END.x,
    y: u ** 3 * START.y + 3 * u ** 2 * t * C1.y + 3 * u * t ** 2 * C2.y + t ** 3 * END.y,
  }
}

export function GravityWell() {
  const ball = useRef<SVGCircleElement>(null)
  const reduced = useSyncExternalStore(subscribe, prefersReducedMotion, () => false)

  useEffect(() => {
    const node = ball.current
    if (!node) return
    if (reduced) {
      node.setAttribute("cx", String(START.x))
      node.setAttribute("cy", String(START.y))
      node.setAttribute("r", "11")
      node.setAttribute("opacity", "1")
      return
    }

    let frame = 0
    const started = performance.now()

    function tick(now: number) {
      const cycle = ((now - started) % 4600) / 4600
      const fall = cycle ** 1.15
      const pos = point(fall)
      const current = ball.current
      if (current) {
        current.setAttribute("cx", pos.x.toFixed(1))
        current.setAttribute("cy", pos.y.toFixed(1))
        current.setAttribute("r", (12 - fall * 8).toFixed(2))
        const visible = cycle > 0.04 && cycle < 0.94
        current.setAttribute("opacity", visible ? "1" : "0")
      }
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [reduced])

  const rings = Array.from({ length: RINGS }, (_, index) => {
    const scale = ringScale(index)
    return {
      rx: round(INNER_X + (OUTER_X - INNER_X) * scale),
      ry: round(INNER_Y + (OUTER_Y - INNER_Y) * scale),
    }
  })

  const spokes = Array.from({ length: SPOKES }, (_, index) => {
    const angle = (Math.PI * 2 * index) / SPOKES - Math.PI / 2
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    return {
      x1: round(CX + OUTER_X * cos),
      y1: round(CY + OUTER_Y * sin),
      x2: round(CX + INNER_X * cos),
      y2: round(CY + INNER_Y * sin),
    }
  })

  return (
    <svg className="shape-banner" viewBox="0 0 800 520" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {spokes.map((spoke) => (
        <line
          key={`${spoke.x1}-${spoke.y1}`}
          x1={spoke.x1}
          y1={spoke.y1}
          x2={spoke.x2}
          y2={spoke.y2}
          stroke="var(--shape-line)"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
      ))}
      {rings.map((ring) => (
        <ellipse
          key={`${ring.rx}-${ring.ry}`}
          cx={CX}
          cy={CY}
          rx={ring.rx}
          ry={ring.ry}
          fill="none"
          stroke="var(--shape)"
          strokeOpacity="0.8"
          strokeWidth="1.15"
        />
      ))}
      <ellipse cx={CX} cy={CY} rx={INNER_X + 8} ry={INNER_Y + 3.5} fill="var(--well)" stroke="var(--shape)" strokeWidth="1.5" />
      <circle ref={ball} cx={START.x} cy={START.y} r="11" fill="var(--shape)" />
    </svg>
  )
}
