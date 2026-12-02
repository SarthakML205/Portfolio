"use client"

import { useEffect, useRef } from "react"
import { useInView } from "@/components/useInView"
import { useReducedMotion } from "@/components/useReducedMotion"

type MapNode = { id: string; x: number; y: number; r: number; label?: string }

const NODES: MapNode[] = [
  { id: "query", x: 318, y: 196, r: 6.5, label: "query" },
  { id: "embed", x: 214, y: 72, r: 4.4, label: "embed" },
  { id: "hybrid", x: 336, y: 48, r: 5, label: "hybrid" },
  { id: "dense", x: 150, y: 128, r: 3.6, label: "dense" },
  { id: "sparse", x: 438, y: 86, r: 3.6, label: "sparse" },
  { id: "index", x: 236, y: 146, r: 4.2, label: "index" },
  { id: "pages", x: 64, y: 112, r: 4, label: "pages" },
  { id: "web", x: 86, y: 196, r: 3.1 },
  { id: "pdf", x: 58, y: 270, r: 4, label: "pdf" },
  { id: "lease", x: 142, y: 328, r: 3.5, label: "lease" },
  { id: "scan", x: 156, y: 236, r: 3 },
  { id: "agent", x: 518, y: 148, r: 5.2, label: "agent" },
  { id: "tools", x: 582, y: 84, r: 3.6, label: "tools" },
  { id: "route", x: 576, y: 206, r: 3.4, label: "route" },
  { id: "plan", x: 468, y: 52, r: 3 },
  { id: "rank", x: 246, y: 304, r: 4.2, label: "rank" },
  { id: "check", x: 372, y: 286, r: 3.5, label: "check" },
  { id: "cite", x: 292, y: 368, r: 4, label: "cite" },
  { id: "answer", x: 456, y: 338, r: 5.4, label: "answer" },
  { id: "cuda", x: 470, y: 236, r: 3.6, label: "cuda" },
]

const LINKS = [
  ["query", "embed"],
  ["query", "hybrid"],
  ["query", "agent"],
  ["query", "rank"],
  ["query", "index"],
  ["query", "check"],
  ["embed", "dense"],
  ["embed", "hybrid"],
  ["embed", "index"],
  ["hybrid", "sparse"],
  ["hybrid", "dense"],
  ["hybrid", "plan"],
  ["dense", "index"],
  ["dense", "pages"],
  ["sparse", "index"],
  ["sparse", "agent"],
  ["index", "pages"],
  ["index", "web"],
  ["index", "pdf"],
  ["pages", "web"],
  ["pages", "pdf"],
  ["pages", "scan"],
  ["pdf", "lease"],
  ["pdf", "scan"],
  ["lease", "scan"],
  ["lease", "rank"],
  ["web", "scan"],
  ["agent", "tools"],
  ["agent", "route"],
  ["agent", "cuda"],
  ["agent", "plan"],
  ["tools", "plan"],
  ["tools", "route"],
  ["route", "cuda"],
  ["rank", "cite"],
  ["rank", "check"],
  ["rank", "answer"],
  ["check", "cite"],
  ["check", "answer"],
  ["cite", "answer"],
  ["cite", "pdf"],
  ["cuda", "answer"],
] as const

const ROUTE = ["query", "hybrid", "sparse", "agent", "tools", "route", "cuda", "answer", "cite", "check", "rank", "lease", "pdf", "index", "pages", "dense", "embed"]

const NODE_INDEX = new Map(NODES.map((node, index) => [node.id, index]))

function round(value: number) {
  return Math.round(value * 100) / 100
}

export function RetrievalField() {
  const edges = useRef<(SVGLineElement | null)[]>([])
  const dots = useRef<(SVGCircleElement | null)[]>([])
  const pulse = useRef<SVGCircleElement>(null)
  const reduced = useReducedMotion()
  const root = useRef<SVGSVGElement>(null)
  const inView = useInView(root)
  const elapsed = useRef(0)

  useEffect(() => {
    function render(progress: number) {
      const span = ROUTE.length
      const wrapped = ((progress % span) + span) % span
      const step = Math.floor(wrapped)
      const local = wrapped - step
      const from = NODES[NODE_INDEX.get(ROUTE[step]) ?? 0]
      const to = NODES[NODE_INDEX.get(ROUTE[(step + 1) % span]) ?? 0]
      const x = from.x + (to.x - from.x) * local
      const y = from.y + (to.y - from.y) * local
      pulse.current?.setAttribute("cx", x.toFixed(1))
      pulse.current?.setAttribute("cy", y.toFixed(1))

      const hot = new Set([from.id, to.id])
      edges.current.forEach((edge, index) => {
        const [left, right] = LINKS[index]
        const active = (left === from.id && right === to.id) || (left === to.id && right === from.id)
        edge?.setAttribute("stroke-opacity", active ? "0.95" : "0.28")
        edge?.setAttribute("stroke-width", active ? "1.8" : "1")
      })
      dots.current.forEach((dot, index) => {
        const node = NODES[index]
        const active = hot.has(node.id)
        dot?.setAttribute("r", (active ? node.r * 1.45 : node.r).toFixed(2))
        dot?.setAttribute("opacity", active ? "1" : "0.72")
      })
    }

    render(4.4)
    if (reduced || !inView) return

    let frame = 0
    const started = performance.now() - elapsed.current

    function tick(now: number) {
      elapsed.current = now - started
      const cycle = (elapsed.current % 14000) / 14000
      render(cycle * ROUTE.length)
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [reduced, inView])

  return (
    <svg ref={root} className="shape-banner" viewBox="0 0 640 420" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {LINKS.map(([left, right], index) => {
        const from = NODES[NODE_INDEX.get(left) ?? 0]
        const to = NODES[NODE_INDEX.get(right) ?? 0]
        return (
          <line
            key={`${left}-${right}`}
            ref={(node) => {
              edges.current[index] = node
            }}
            x1={from.x}
            y1={from.y}
            x2={to.x}
            y2={to.y}
            stroke="var(--shape)"
            strokeOpacity="0.28"
            strokeWidth="1"
          />
        )
      })}
      {NODES.map((node, index) => (
        <circle
          key={node.id}
          ref={(element) => {
            dots.current[index] = element
          }}
          cx={node.x}
          cy={node.y}
          r={node.r}
          fill="var(--shape)"
          opacity="0.72"
        />
      ))}
      {NODES.map(
        (node) =>
          node.label ? (
            <text
              key={`${node.id}-label`}
              x={node.x}
              y={round(node.y - node.r - 7)}
              textAnchor="middle"
              fill="var(--ink)"
              fontSize="12"
              style={{ fontFamily: "var(--font-mono), ui-monospace, monospace" }}
            >
              {node.label}
            </text>
          ) : null,
      )}
      <circle ref={pulse} cx="318" cy="196" r="4.5" fill="var(--page)" stroke="var(--shape)" strokeWidth="2" />
    </svg>
  )
}
