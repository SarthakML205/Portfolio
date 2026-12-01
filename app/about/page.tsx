import type { Metadata } from "next"
import { ExperienceList } from "@/components/ExperienceList"
import { PageHeader } from "@/components/PageHeader"
import { Reveal } from "@/components/Reveal"
import { experience, profile, skillGroups } from "@/content/site"

export const metadata: Metadata = {
  title: "About",
  description: profile.excerpt,
}

export default function AboutPage() {
  return (
    <main id="content">
      <PageHeader eyebrow={profile.role} title={profile.name} lede={profile.excerpt} />
      <div className="mx-auto max-w-5xl px-6 py-16">
        <Reveal>
          <div className="max-w-3xl space-y-5 text-lg leading-relaxed">
            {profile.about.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          {profile.resumeUrl ? (
            <a
              href={profile.resumeUrl}
              className="mt-8 inline-block text-sm text-burgundy underline decoration-burgundy/40 underline-offset-4 hover:decoration-burgundy"
            >
              Download resume
            </a>
          ) : null}
        </Reveal>

        <Reveal>
          <section className="mt-20" aria-labelledby="skills-heading">
            <h2 id="skills-heading" className="font-serif text-3xl tracking-tight">
              Skills
            </h2>
            <ul className="mt-8 grid gap-10 sm:grid-cols-3">
              {skillGroups.map((group) => (
                <li key={group.label}>
                  <h3 className="text-xs font-medium tracking-[0.16em] text-burgundy uppercase">
                    {group.label}
                  </h3>
                  <ul className="mt-4 flex flex-col gap-2">
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </section>
        </Reveal>

        <Reveal>
          <section className="mt-20" aria-labelledby="experience-heading">
            <h2 id="experience-heading" className="font-serif text-3xl tracking-tight">
              Experience
            </h2>
            <div className="mt-8">
              <ExperienceList items={experience} detailed />
            </div>
          </section>
        </Reveal>
      </div>
    </main>
  )
}
