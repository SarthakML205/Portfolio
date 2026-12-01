import Link from "next/link"
import { Mark } from "@/components/Mark"
import { ProjectCard } from "@/components/ProjectCard"
import { getProfile, listFeaturedProjects } from "@/lib/text-content"

export default function HomePage() {
  const profile = getProfile()
  const featured = listFeaturedProjects()
  const focus = profile.focus.split(",").map((item) => item.trim()).filter(Boolean)

  return (
    <main id="content">
      <section className="relative px-6 pt-10 pb-8">
        <ul className="absolute top-16 left-8 hidden flex-col gap-2 font-mono text-[11px] tracking-[0.16em] text-muted uppercase lg:flex">
          {focus.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className="hero-rise">
          <Mark />
        </div>
        <h1
          className="hero-rise text-center text-3xl tracking-tight md:text-4xl"
          style={{ animationDelay: "80ms" }}
        >
          {profile.name}
        </h1>
        <p
          className="hero-rise mt-2 text-center font-mono text-[11px] tracking-[0.2em] text-burgundy-bright uppercase"
          style={{ animationDelay: "140ms" }}
        >
          {profile.role}
        </p>
        <p
          className="hero-rise mx-auto mt-4 max-w-md text-center text-sm leading-relaxed text-muted"
          style={{ animationDelay: "200ms" }}
        >
          {profile.headline}
        </p>
        <div
          className="hero-rise mt-6 flex flex-wrap items-center justify-center gap-3"
          style={{ animationDelay: "260ms" }}
        >
          <a
            href={`mailto:${profile.email}`}
            className="rounded-full bg-[#2a2a2a] px-4 py-2 text-sm text-ink hover:bg-[#3a3a3a]"
          >
            Email
          </a>
          <a
            href={profile.github}
            className="rounded-full border border-white/15 px-4 py-2 text-sm text-ink hover:border-burgundy-bright"
            rel="noreferrer"
            target="_blank"
          >
            GitHub
          </a>
        </div>
        <p className="mt-4 text-center text-xs text-muted">· {profile.availability}</p>
      </section>

      <section id="work" className="px-3 pb-6 sm:px-4">
        <div className="mb-4 flex items-end justify-between px-2">
          <h2 className="font-mono text-[11px] tracking-[0.18em] text-muted uppercase">Selected work</h2>
          <Link href="/projects" className="text-sm text-burgundy-bright hover:text-ink">
            All work
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {featured.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </section>
    </main>
  )
}
