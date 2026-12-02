"use client"

import { useEffect, useRef, type ReactNode } from "react"
import { playCardMotion } from "@/components/cardMotionEngine"
import { useReducedMotion } from "@/components/useReducedMotion"

export function CardRail({
  label,
  kicker,
  title,
  children,
}: {
  label: string
  kicker?: string
  title?: string
  children: ReactNode
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const node = scroller.current
    if (!node || reduced) return
    const motions = Array.from(node.querySelectorAll<HTMLElement>("[data-motion]"))
    if (motions.length === 0) return

    const visible = new Set<HTMLElement>()
    let hovered: HTMLElement | null = null
    let active: HTMLElement | null = null
    let stop: (() => void) | null = null

    function choose() {
      const next = hovered ?? motions.find((motion) => visible.has(motion)) ?? null
      if (next === active) return
      stop?.()
      stop = null
      active?.setAttribute("data-live", "false")
      active = next
      if (active) {
        active.setAttribute("data-live", "true")
        stop = playCardMotion(active)
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const motion = entry.target as HTMLElement
          if (entry.intersectionRatio >= 0.6) visible.add(motion)
          else visible.delete(motion)
        }
        choose()
      },
      { threshold: [0, 0.6, 1] },
    )

    const cleanups = motions.map((motion) => {
      observer.observe(motion)
      const card = motion.closest("article") ?? motion
      const enter = () => {
        hovered = motion
        choose()
      }
      const leave = () => {
        if (hovered === motion) hovered = null
        choose()
      }
      card.addEventListener("pointerenter", enter)
      card.addEventListener("pointerleave", leave)
      return () => {
        card.removeEventListener("pointerenter", enter)
        card.removeEventListener("pointerleave", leave)
      }
    })

    return () => {
      observer.disconnect()
      cleanups.forEach((cleanup) => cleanup())
      stop?.()
      active?.setAttribute("data-live", "false")
    }
  }, [reduced])

  function move(direction: number) {
    const node = scroller.current
    if (!node) return
    node.scrollBy({ left: direction * Math.max(node.clientWidth * 0.8, 280), behavior: "smooth" })
  }

  return (
    <div>
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          {kicker ? <p className="font-mono text-[11px] tracking-[0.16em] text-burgundy-bright uppercase">{kicker}</p> : null}
          {title ? <h2 className="mt-2 text-2xl tracking-tight">{title}</h2> : null}
        </div>
        <div className="flex shrink-0 gap-2">
          <button type="button" className="rail-btn" onClick={() => move(-1)} aria-label={`Previous ${label}`}>
            ←
          </button>
          <button type="button" className="rail-btn" onClick={() => move(1)} aria-label={`Next ${label}`}>
            →
          </button>
        </div>
      </div>
      <div ref={scroller} className="rail">
        {children}
      </div>
    </div>
  )
}
