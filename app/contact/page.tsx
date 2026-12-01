import type { Metadata } from "next"
import { ContactForm } from "@/components/ContactForm"
import { PageHeader } from "@/components/PageHeader"
import { contact, profile } from "@/content/site"

export const metadata: Metadata = {
  title: "Contact",
  description: contact.note,
}

export default function ContactPage() {
  return (
    <main id="content">
      <PageHeader eyebrow="Contact" title={contact.prompt} lede={contact.note} />
      <div className="mx-auto grid max-w-5xl gap-16 px-6 py-16 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.1fr)]">
        <section aria-labelledby="contact-details">
          <h2 id="contact-details" className="font-serif text-2xl tracking-tight">
            Details
          </h2>
          <dl className="mt-6 space-y-5">
            <div>
              <dt className="text-xs tracking-[0.16em] text-muted uppercase">Email</dt>
              <dd className="mt-1">
                <a
                  href={`mailto:${profile.email}`}
                  className="text-burgundy underline decoration-burgundy/40 underline-offset-4 hover:decoration-burgundy"
                >
                  {profile.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="text-xs tracking-[0.16em] text-muted uppercase">Location</dt>
              <dd className="mt-1">{profile.location}</dd>
            </div>
            <div>
              <dt className="text-xs tracking-[0.16em] text-muted uppercase">Availability</dt>
              <dd className="mt-1">{profile.availability}</dd>
            </div>
          </dl>
          <ul className="mt-8 flex flex-col gap-2">
            {profile.socials.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="text-burgundy underline decoration-burgundy/40 underline-offset-4 hover:decoration-burgundy"
                  rel="noreferrer"
                  target="_blank"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          {profile.resumeUrl ? (
            <a
              href={profile.resumeUrl}
              className="mt-6 inline-block text-sm text-burgundy underline decoration-burgundy/40 underline-offset-4 hover:decoration-burgundy"
            >
              Download resume
            </a>
          ) : null}
        </section>
        <ContactForm email={profile.email} />
      </div>
    </main>
  )
}
