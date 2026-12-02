"use client"

import { useEffect, useRef } from "react"
import { useInView } from "@/components/useInView"
import { useReducedMotion } from "@/components/useReducedMotion"

const X = 78
const W = 484
const H = 52
const LAYERS = [
  { y: 36, name: "FastAPI", role: "HTTP", chip: "request" },
  { y: 108, name: "Agent", role: "8 tools", chip: "route" },
  { y: 180, name: "vLLM", role: "runtime", chip: "batch" },
  { y: 252, name: "Qwen3-14B", role: "AWQ", chip: "weights" },
  { y: 324, name: "CUDA", role: "4× A100", chip: "tokens" },
]

export function LayerPulse() {
  const bodies = useRef<(SVGRectElement | null)[]>([])
  const bars = useRef<(SVGRectElement | null)[]>([])
  const chip = useRef<SVGGElement>(null)
  const chipText = useRef<SVGTextElement>(null)
  const reduced = useReducedMotion()
  const root = useRef<SVGSVGElement>(null)
  const inView = useInView(root)
  const elapsed = useRef(0)

  useEffect(() => {
    function render(position: number) {
      const last = LAYERS.length - 1
      const clamped = Math.min(last, Math.max(0, position))
      const index = Math.min(last, Math.round(clamped))
      const layer = LAYERS[index]
      const y = layer.y + H / 2 - 11
      chip.current?.setAttribute("transform", `translate(${X + W - 118} ${y})`)
      if (chipText.current) chipText.current.textContent = layer.chip
      bodies.current.forEach((body, bodyIndex) => {
        const active = bodyIndex === index
        body?.setAttribute("stroke-opacity", active ? "1" : "0.32")
        body?.setAttribute("stroke-width", active ? "1.8" : "1")
      })
      bars.current.forEach((bar, barIndex) => {
        bar?.setAttribute("opacity", barIndex === index ? "1" : "0.35")
      })
    }

    render(3)
    if (reduced || !inView) return

    let frame = 0
    const started = performance.now() - elapsed.current

    function tick(now: number) {
      elapsed.current = now - started
      const cycle = (elapsed.current % 6400) / 6400
      const dwell = cycle * LAYERS.length
      const index = Math.min(LAYERS.length - 1, Math.floor(dwell))
      const local = dwell - index
      const hold = local < 0.72 ? index : Math.min(LAYERS.length - 1, index + (local - 0.72) / 0.28)
      render(hold)
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [reduced, inView])

  return (
    <svg ref={root} className="shape-banner" viewBox="0 0 640 430" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <text
        x="320"
        y="20"
        textAnchor="middle"
        fill="var(--muted)"
        fontSize="12"
        style={{ fontFamily: "var(--font-mono), ui-monospace, monospace" }}
      >
        prompt in
      </text>
      {LAYERS.map((layer, index) => (
        <g key={layer.name}>
          {index < LAYERS.length - 1 ? (
            <line
              x1={X + 28}
              y1={layer.y + H}
              x2={X + 28}
              y2={LAYERS[index + 1].y}
              stroke="var(--shape)"
              strokeOpacity="0.35"
              strokeWidth="1"
            />
          ) : null}
          <rect x={X + 7} y={layer.y + 7} width={W} height={H} rx="10" fill="var(--well)" />
          <rect
            ref={(node) => {
              bodies.current[index] = node
            }}
            x={X}
            y={layer.y}
            width={W}
            height={H}
            rx="10"
            fill="var(--card)"
            stroke="var(--shape)"
            strokeOpacity={index === 3 ? 1 : 0.32}
            strokeWidth={index === 3 ? 1.8 : 1}
          />
          <rect
            ref={(node) => {
              bars.current[index] = node
            }}
            x={X + 12}
            y={layer.y + 14}
            width="4"
            height={H - 28}
            rx="2"
            fill="var(--shape)"
            opacity={index === 3 ? 1 : 0.35}
          />
          <text
            x={X + 28}
            y={layer.y + H / 2 + 1}
            dominantBaseline="middle"
            fill="var(--ink)"
            fontSize="16"
            style={{ fontFamily: "var(--font-mono), ui-monospace, monospace" }}
          >
            {layer.name}
          </text>
          <text
            x={X + W - 132}
            y={layer.y + H / 2 + 1}
            textAnchor="end"
            dominantBaseline="middle"
            fill="var(--burgundy-bright)"
            fontSize="12"
            style={{ fontFamily: "var(--font-mono), ui-monospace, monospace" }}
          >
            {layer.role}
          </text>
        </g>
      ))}
      <text
        x="320"
        y="408"
        textAnchor="middle"
        fill="var(--muted)"
        fontSize="12"
        style={{ fontFamily: "var(--font-mono), ui-monospace, monospace" }}
      >
        tokens out
      </text>
      <g ref={chip} transform={`translate(${X + W - 118} ${LAYERS[3].y + H / 2 - 11})`}>
        <rect width="86" height="22" rx="11" fill="var(--shape)" />
        <text
          ref={chipText}
          x="43"
          y="12"
          textAnchor="middle"
          dominantBaseline="middle"
          fill="var(--hover-ink)"
          fontSize="11"
          style={{ fontFamily: "var(--font-mono), ui-monospace, monospace" }}
        >
          weights
        </text>
      </g>
    </svg>
  )
}
