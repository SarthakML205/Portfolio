import Link from "next/link"
import { ExperienceList } from "@/components/ExperienceList"
import { Hero } from "@/components/Hero"
import { ProjectCard } from "@/components/ProjectCard"
import { Reveal } from "@/components/Reveal"
import { contact, experience, profile } from "@/content/site"
import { getFeaturedProjects } from "@/lib/content"

export default function HomePage() {
  const featured = getFeaturedProjects()

  return (
    <main id="content">
      <Hero
        name={profile.name}
        role={profile.role}
        headline={profile.headline}
        location={profile.location}
        availability={profile.availability}
      />

      <section className="mx-auto max-w-5xl px-6 py-20">
        <Reveal>
          <p className="text-xs font-medium tracking-[0.18em] text-burgundy uppercase">
            About
          </p>
          <p className="mt-4 max-w-3xl font-serif text-3xl leading-snug tracking-tight text-ink md:text-4xl">
            {profile.excerpt}
          </p>
          <Link
            href="/about"
            className="mt-6 inline-block text-sm text-burgundy underline decoration-burgundy/40 underline-offset-4 hover:decoration-burgundy"
          >
            Read the full profile
          </Link>
        </Reveal>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-5xl px-6 py-20">
          <Reveal>
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-serif text-3xl tracking-tight md:text-4xl">Selected work</h2>
              <Link
                href="/projects"
                className="text-sm text-burgundy underline decoration-burgundy/40 underline-offset-4 hover:decoration-burgundy"
              >
                All projects
              </Link>
            </div>
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {featured.map((project) => (
              <Reveal key={project.slug} className="h-full">
                <ProjectCard project={project} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-5xl px-6 py-20">
          <Reveal>
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-serif text-3xl tracking-tight md:text-4xl">Experience</h2>
              <Link
                href="/about"
                className="text-sm text-burgundy underline decoration-burgundy/40 underline-offset-4 hover:decoration-burgundy"
              >
                Full profile
              </Link>
            </div>
            <div className="mt-10">
              <ExperienceList items={experience} detailed={false} />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-5xl px-6 py-20">
          <Reveal>
            <p className="text-xs font-medium tracking-[0.18em] text-burgundy uppercase">
              Contact
            </p>
            <h2 className="mt-4 max-w-2xl font-serif text-4xl leading-tight tracking-tight md:text-5xl">
              {contact.prompt}
            </h2>
            <Link
              href="/contact"
              className="mt-8 inline-flex items-center justify-center bg-burgundy px-5 py-2.5 text-sm font-medium text-hero-ink transition-colors hover:bg-burgundy-deep"
            >
              Start a conversation
            </Link>
          </Reveal>
        </div>
      </section>
    </main>
  )
}
