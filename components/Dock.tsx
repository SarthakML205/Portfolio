"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

const links = [
  { href: "/projects", label: "Works" },
  { href: "/about", label: "About" },
  { href: "/research", label: "Research" },
  { href: "/contact", label: "Contact" },
] as const

function isActive(pathname: string, href: string) {
  if (href === "/projects") {
    return pathname === "/projects" || pathname.startsWith("/projects/")
  }
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function Dock() {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Primary"
      className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2"
    >
      <ul className="flex items-center gap-1 rounded-full border border-white/10 bg-black/75 px-2 py-1.5 shadow-[0_10px_40px_rgba(0,0,0,0.45)] backdrop-blur-md">
        {links.map((link) => {
          const active = isActive(pathname, link.href)
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-sm text-ink"
                    : "flex items-center gap-2 rounded-full px-3 py-1.5 text-sm text-muted hover:text-ink"
                }
              >
                {active ? (
                  <span className="h-1.5 w-1.5 rounded-full bg-burgundy-bright" aria-hidden="true" />
                ) : null}
                {link.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
