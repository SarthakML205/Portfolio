"use client"

import { motion, useReducedMotion } from "motion/react"
import { usePathname } from "next/navigation"
import { useEffect, type ReactNode } from "react"

const ease = [0.22, 1, 0.36, 1] as const

// The first paint stays visible without JavaScript. Later navigations fade in.
let hasEntered = false

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const reduce = useReducedMotion()
  const play = hasEntered && reduce !== true

  useEffect(() => {
    hasEntered = true
  }, [])

  return (
    <motion.div
      key={pathname}
      className="flex flex-1 flex-col"
      initial={play ? { opacity: 0, y: 8 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: play ? 0.35 : 0, ease }}
    >
      {children}
    </motion.div>
  )
}
