"use client"

import { useEffect, useRef } from "react"
import { useReducedMotion } from "@/components/useReducedMotion"

const QUERY = { x: 250, y: 196 }
const REACH = 128

function round(value: number) {
  return Math.round(value * 100) / 100
}

const HOMES = Array.from({ length: 30 }, (_, index) => {
  const angle = index * 2.399
  const radius = 36 + (index % 7) * 26
  return {
    x: round(320 + Math.cos(angle) * radius * 1.28),
    y: round(210 + Math.sin(angle) * radius * 0.7),
  }
})

function pullOf(home: { x: number; y: number }, query: { x: number; y: number }) {
  const dx = home.x - query.x
  const dy = home.y - query.y
  const distance = Math.hypot(dx, dy)
  if (distance >= REACH) return 0
  const nearness = 1 - distance / REACH
  return nearness * nearness
}

export function RetrievalField() {
  const dots = useRef<(SVGCircleElement | null)[]>([])
  const links = useRef<(SVGLineElement | null)[]>([])
  const query = useRef<SVGCircleElement>(null)
  const ring = useRef<SVGCircleElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    function render(qx: number, qy: number) {
      query.current?.setAttribute("cx", qx.toFixed(1))
      query.current?.setAttribute("cy", qy.toFixed(1))
      ring.current?.setAttribute("cx", qx.toFixed(1))
      ring.current?.setAttribute("cy", qy.toFixed(1))
      HOMES.forEach((home, index) => {
        const pull = pullOf(home, { x: qx, y: qy })
        const x = home.x + (qx - home.x) * pull * 0.58
        const y = home.y + (qy - home.y) * pull * 0.58
        const dot = dots.current[index]
        const link = links.current[index]
        if (dot) {
          dot.setAttribute("cx", x.toFixed(1))
          dot.setAttribute("cy", y.toFixed(1))
          dot.setAttribute("r", (2.6 + pull * 2.4).toFixed(2))
          dot.setAttribute("opacity", (0.28 + pull * 0.72).toFixed(2))
        }
        if (link) {
          link.setAttribute("x1", x.toFixed(1))
          link.setAttribute("y1", y.toFixed(1))
          link.setAttribute("x2", qx.toFixed(1))
          link.setAttribute("y2", qy.toFixed(1))
          link.setAttribute("opacity", pull > 0.18 ? (pull * 0.55).toFixed(2) : "0")
        }
      })
    }

    render(QUERY.x, QUERY.y)
    if (reduced) return

    let frame = 0
    const started = performance.now()

    function tick(now: number) {
      const cycle = ((now - started) % 9000) / 9000
      const angle = cycle * Math.PI * 2
      render(320 + Math.cos(angle) * 96, 210 + Math.sin(angle) * 52)
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [reduced])

  return (
    <svg className="shape-banner" viewBox="0 0 640 420" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {HOMES.map((home, index) => (
        <line
          key={`link-${home.x}-${home.y}`}
          ref={(node) => {
            links.current[index] = node
          }}
          x1={home.x}
          y1={home.y}
          x2={QUERY.x}
          y2={QUERY.y}
          stroke="var(--shape)"
          strokeOpacity="0"
          strokeWidth="1"
        />
      ))}
      {HOMES.map((home, index) => (
        <circle
          key={`${home.x}-${home.y}`}
          ref={(node) => {
            dots.current[index] = node
          }}
          cx={home.x}
          cy={home.y}
          r={2.6}
          fill="var(--shape)"
          opacity={0.28}
        />
      ))}
      <circle ref={ring} cx={QUERY.x} cy={QUERY.y} r="16" fill="none" stroke="var(--shape)" strokeOpacity="0.45" />
      <circle ref={query} cx={QUERY.x} cy={QUERY.y} r="6.5" fill="var(--shape)" />
    </svg>
  )
}
