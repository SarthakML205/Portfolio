import Link from "next/link"
import { profile } from "@/content/site"

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/contact", label: "Contact" },
]

export function Footer() {
  return (
    <footer className="on-dark bg-hero text-hero-ink">
      <div className="mx-auto grid max-w-5xl gap-10 px-6 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-serif text-2xl tracking-tight">{profile.name}</p>
          <p className="mt-2 text-sm text-hero-muted">{profile.role}</p>
          <a
            href={`mailto:${profile.email}`}
            className="mt-4 inline-block text-sm text-burgundy-bright underline decoration-burgundy-bright/40 underline-offset-4 hover:decoration-burgundy-bright"
          >
            {profile.email}
          </a>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-col gap-2">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sm text-hero-muted hover:text-hero-ink">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="flex flex-col gap-2">
          {profile.socials.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="text-sm text-hero-muted hover:text-hero-ink"
                rel="noreferrer"
                target="_blank"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-5xl px-6 py-4 text-xs text-hero-muted">
          © {profile.copyrightYear} {profile.name}
        </p>
      </div>
    </footer>
  )
}
