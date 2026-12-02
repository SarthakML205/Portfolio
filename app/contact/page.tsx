import type { Metadata } from "next"
import Link from "next/link"
import { ContactForm } from "@/components/ContactForm"
import { getProfile } from "@/lib/text-content"

export const metadata: Metadata = {
  title: "Contact",
}

export default function ContactPage() {
  const profile = getProfile()
  const links = [
    { label: "Email", href: `mailto:${profile.email}`, value: profile.email },
    { label: "Phone", href: `tel:${profile.phone.replace(/\s/g, "")}`, value: profile.phone },
    { label: "GitHub", href: profile.github, value: profile.githubLabel || "GitHub" },
    { label: "LinkedIn", href: profile.linkedin, value: "LinkedIn" },
    { label: "Resume", href: "/cv#resume", value: "Read the CV" },
    { label: "Video CV", href: "/cv#video", value: "Watch the introduction" },
  ]

  return (
    <main id="content" className="px-6 pt-8">
      <Link href="/" className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase hover:text-ink">
        ← Back
      </Link>
      <div className="mx-auto mt-8 grid max-w-3xl gap-12 md:grid-cols-[0.8fr_1.1fr]">
        <section>
          <h1 className="text-2xl tracking-tight">Contact</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {profile.location}. {profile.availability}.
          </p>
          <dl className="mt-8 space-y-4">
            {links.map((link) => (
              <div key={link.label}>
                <dt className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">{link.label}</dt>
                <dd className="mt-1 text-sm">
                  <a
                    href={link.href}
                    className="text-burgundy-bright hover:text-ink"
                    {...(link.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                  >
                    {link.value}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <ContactForm email={profile.email} />
      </div>
    </main>
  )
}
