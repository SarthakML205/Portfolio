"use client"

import { useEffect, useRef } from "react"
import { useInView } from "@/components/useInView"
import { useReducedMotion } from "@/components/useReducedMotion"

type Stat = { value: string; label: string }

const COUNT_MS = 1400
const RING_MS = 4000
const RING_R = 15
const RING_C = 2 * Math.PI * RING_R

function parse(value: string) {
  const match = value.match(/^(\d+)(\+?)$/)
  return match ? { target: Number(match[1]), suffix: match[2] } : null
}

function easeOut(t: number) {
  return 1 - (1 - t) ** 3
}

export function StatCounters({ stats }: { stats: Stat[] }) {
  const root = useRef<HTMLUListElement>(null)
  const numbers = useRef<(HTMLSpanElement | null)[]>([])
  const ring = useRef<SVGCircleElement>(null)
  const played = useRef(false)
  const inView = useInView(root)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!inView || reduced || played.current) return
    played.current = true
    const spans = [...numbers.current]
    const sweepRing = ring.current
    let frame = 0
    const started = performance.now()

    function tick(now: number) {
      const elapsed = now - started
      const t = Math.min(1, elapsed / COUNT_MS)
      stats.forEach((stat, index) => {
        const parsed = parse(stat.value)
        const node = spans[index]
        if (!parsed || !node) return
        node.textContent = t < 1 ? String(Math.round(parsed.target * easeOut(t))) : `${parsed.target}${parsed.suffix}`
      })
      const sweep = Math.min(1, elapsed / RING_MS)
      sweepRing?.setAttribute("stroke-dashoffset", (RING_C * (1 - sweep)).toFixed(2))
      if (elapsed < Math.max(COUNT_MS, RING_MS)) frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      stats.forEach((stat, index) => {
        const node = spans[index]
        if (node && parse(stat.value)) node.textContent = stat.value
      })
      sweepRing?.setAttribute("stroke-dashoffset", "0")
    }
  }, [inView, reduced, stats])

  return (
    <ul ref={root} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => (
        <li key={stat.label} className="rounded-2xl border border-line bg-card px-5 py-4">
          <p className="flex items-center gap-3 text-3xl tracking-tight text-burgundy-bright">
            <span
              ref={(node) => {
                numbers.current[index] = node
              }}
              className="tabular-nums"
            >
              {stat.value}
            </span>
            {parse(stat.value) ? null : (
              <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
                <circle cx="18" cy="18" r={RING_R} fill="none" stroke="var(--line)" strokeWidth="2.5" />
                <circle
                  ref={ring}
                  cx="18"
                  cy="18"
                  r={RING_R}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray={RING_C.toFixed(2)}
                  strokeDashoffset="0"
                  transform="rotate(-90 18 18)"
                />
              </svg>
            )}
          </p>
          <p className="mt-2 text-sm leading-snug text-muted">{stat.label}</p>
        </li>
      ))}
    </ul>
  )
}
