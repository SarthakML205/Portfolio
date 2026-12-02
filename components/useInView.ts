"use client"

import { useEffect, useState, type RefObject } from "react"

export function useInView<T extends Element>(ref: RefObject<T | null>, rootMargin = "0px") {
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin })
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref, rootMargin])

  return inView
}
