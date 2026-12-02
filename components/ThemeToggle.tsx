"use client"

import { useSyncExternalStore } from "react"

function subscribe(onStoreChange: () => void) {
  window.addEventListener("theme-change", onStoreChange)
  return () => window.removeEventListener("theme-change", onStoreChange)
}

function snapshot() {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark"
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, snapshot, () => "dark")
  const light = theme === "light"

  function toggle() {
    const next = light ? "dark" : "light"
    document.documentElement.dataset.theme = next
    localStorage.setItem("theme", next)
    window.dispatchEvent(new Event("theme-change"))
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={light}
      className="rounded-full px-2 py-1 text-[12px] text-muted hover:text-ink sm:px-3 sm:py-1.5 sm:text-sm"
    >
      {light ? "Dark" : "Light"}
    </button>
  )
}
