"use client"

import { useEffect, useRef } from "react"
import { useReducedMotion } from "@/components/useReducedMotion"

const LAYERS = [
  { y: 78, rx: 168, ry: 26 },
  { y: 148, rx: 196, ry: 30 },
  { y: 220, rx: 214, ry: 34 },
  { y: 292, rx: 196, ry: 30 },
  { y: 364, rx: 168, ry: 26 },
]

export function LayerPulse() {
  const plates = useRef<(SVGEllipseElement | null)[]>([])
  const pulse = useRef<SVGEllipseElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    function render(position: number) {
      const last = LAYERS.length - 1
      const clamped = Math.min(last, Math.max(0, position))
      const index = Math.min(last - 1, Math.floor(clamped))
      const local = clamped - index
      const from = LAYERS[index]
      const to = LAYERS[Math.min(last, index + 1)]
      const y = from.y + (to.y - from.y) * local
      const rx = from.rx + (to.rx - from.rx) * local
      const ry = from.ry + (to.ry - from.ry) * local
      pulse.current?.setAttribute("cy", y.toFixed(1))
      pulse.current?.setAttribute("rx", (rx * 0.42).toFixed(1))
      pulse.current?.setAttribute("ry", (ry * 0.55).toFixed(1))
      plates.current.forEach((plate, plateIndex) => {
        const distance = Math.abs(plateIndex - clamped)
        const active = Math.max(0, 1 - distance)
        plate?.setAttribute("stroke-opacity", (0.28 + active * 0.72).toFixed(2))
        plate?.setAttribute("stroke-width", (1 + active * 0.8).toFixed(2))
      })
    }

    render(2)
    if (reduced) return

    let frame = 0
    const started = performance.now()

    function tick(now: number) {
      const cycle = ((now - started) % 5600) / 5600
      render(cycle * (LAYERS.length - 1))
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [reduced])

  return (
    <svg className="shape-banner" viewBox="0 0 640 460" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <line x1="320" y1="78" x2="320" y2="364" stroke="var(--shape)" strokeOpacity="0.28" strokeWidth="1" />
      {LAYERS.map((layer, index) => (
        <ellipse
          key={layer.y}
          ref={(node) => {
            plates.current[index] = node
          }}
          cx="320"
          cy={layer.y}
          rx={layer.rx}
          ry={layer.ry}
          fill="none"
          stroke="var(--shape)"
          strokeOpacity={index === 2 ? 1 : 0.28}
          strokeWidth={index === 2 ? 1.8 : 1}
        />
      ))}
      <ellipse ref={pulse} cx="320" cy="220" rx="90" ry="18" fill="var(--shape)" opacity="0.9" />
    </svg>
  )
}
