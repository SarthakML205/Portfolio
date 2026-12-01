"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ThemeToggle } from "@/components/ThemeToggle"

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
      <ul className="flex max-w-[calc(100vw-1rem)] items-center gap-0.5 rounded-full border border-line bg-dock px-1 py-1 shadow-[0_10px_40px_rgba(0,0,0,0.28)] backdrop-blur-md sm:gap-1 sm:px-2 sm:py-1.5">
        {links.map((link) => {
          const active = isActive(pathname, link.href)
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "flex items-center gap-1.5 rounded-full bg-fill/10 px-2 py-1 text-[12px] text-ink sm:px-3 sm:py-1.5 sm:text-sm"
                    : "flex items-center gap-1.5 rounded-full px-2 py-1 text-[12px] text-muted hover:text-ink sm:px-3 sm:py-1.5 sm:text-sm"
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
        <li className="border-l border-line pl-1">
          <ThemeToggle />
        </li>
      </ul>
    </nav>
  )
}
