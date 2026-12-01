"use client"

import { useRef, type ReactNode } from "react"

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
