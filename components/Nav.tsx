"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/contact", label: "Contact" },
] as const

function isActive(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/"
  }
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function Nav({ name }: { name: string }) {
  const pathname = usePathname()
  const onHome = pathname === "/"
  const [menuPath, setMenuPath] = useState<string | null>(null)
  const open = menuPath === pathname

  useEffect(() => {
    if (!open) {
      return
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuPath(null)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <header
      className={
        onHome
          ? "on-dark sticky top-0 z-40 border-b border-white/10 bg-hero text-hero-ink"
          : "sticky top-0 z-40 border-b border-line bg-page/95 text-ink backdrop-blur-sm"
      }
    >
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-6">
        <Link href="/" className="truncate font-serif text-lg tracking-tight">
          {name}
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {links.map((link) => {
            const active = isActive(pathname, link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? onHome
                      ? "text-sm underline decoration-burgundy-bright decoration-2 underline-offset-8"
                      : "text-sm underline decoration-burgundy decoration-2 underline-offset-8"
                    : "text-sm opacity-80 transition-opacity hover:opacity-100"
                }
              >
                {link.label}
              </Link>
            )
          })}
        </nav>
        <button
          type="button"
          className="text-sm md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setMenuPath(open ? null : pathname)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open ? (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="border-t border-current/10 px-6 py-4 md:hidden"
        >
          <ul className="flex flex-col gap-3">
            {links.map((link) => {
              const active = isActive(pathname, link.href)
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={
                      active
                        ? onHome
                          ? "text-base underline decoration-burgundy-bright decoration-2 underline-offset-4"
                          : "text-base underline decoration-burgundy decoration-2 underline-offset-4"
                        : "text-base"
                    }
                  >
                    {link.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      ) : null}
    </header>
  )
}
