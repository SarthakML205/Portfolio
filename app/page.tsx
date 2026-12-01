import Image from "next/image"
import Link from "next/link"
import { CaseWriteup } from "@/components/CaseWriteup"
import { ProjectCard } from "@/components/ProjectCard"
import { SkillBoard } from "@/components/SkillBoard"
import { getProfile, listFeaturedProjects, listShippedWorks } from "@/lib/text-content"

export default function HomePage() {
  const profile = getProfile()
  const shipped = listShippedWorks()
  const works = listFeaturedProjects()
  const focus = profile.focus.split(",").map((item) => item.trim()).filter(Boolean)
  const ticker = [...focus, ...focus, ...focus, ...focus]

  return (
    <main id="content">
      <section className="hero-frame">
        <Image src="/images/hero-lattice.jpg" alt="" fill priority className="object-cover" sizes="100vw" />
        <div className="hero-shade" />
        <div className="relative flex min-h-[78vh] flex-col justify-end px-6 pt-24 pb-12 md:px-12">
          <p className="hero-rise font-mono text-[11px] tracking-[0.22em] text-burgundy-bright uppercase">
            {profile.role} · {profile.location}
          </p>
          <h1 className="hero-rise mt-3 max-w-3xl text-5xl tracking-tight md:text-7xl" style={{ animationDelay: "80ms" }}>
            {profile.name}
          </h1>
          <p
            className="hero-rise mt-4 max-w-xl text-base leading-relaxed text-ink md:text-lg"
            style={{ animationDelay: "160ms" }}
          >
            {profile.headline}
          </p>
          <p className="hero-rise mt-3 text-sm text-muted" style={{ animationDelay: "220ms" }}>
            {profile.availability}
          </p>
          <div className="hero-rise mt-6 flex flex-wrap gap-3" style={{ animationDelay: "280ms" }}>
            <a className="btn-fill" href={profile.github} rel="noreferrer" target="_blank">
              GitHub
            </a>
            <a className="btn-line bg-card/70" href={profile.linkedin} rel="noreferrer" target="_blank">
              LinkedIn
            </a>
            <a className="btn-line bg-card/70" href={`mailto:${profile.email}`}>
              Email
            </a>
          </div>
        </div>
      </section>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track py-3">
          {ticker.map((item, index) => (
            <span key={`${item}-${index}`} className="px-6 font-mono text-[11px] tracking-[0.2em] text-muted uppercase">
              {item} <span className="text-burgundy-bright">/</span>
            </span>
          ))}
        </div>
      </div>

      <section className="px-6 py-14 md:px-12">
        <div className="mx-auto max-w-5xl">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-2xl tracking-tight md:text-3xl">What I have shipped</h2>
            <p className="hidden max-w-xs text-right text-sm text-muted sm:block">
              Genesis Genie, and the systems built for MHADA and the Government of Maharashtra.
            </p>
          </div>
          <div className="mt-10 space-y-16">
            {shipped.map((piece) => (
              <div key={piece.slug} className="border-t border-line pt-10">
                <CaseWriteup piece={piece} />
                <p className="mt-6">
                  <Link href={`/projects/${piece.slug}`} className="text-sm text-burgundy-bright hover:text-ink">
                    Open this write-up
                  </Link>
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="skills" className="border-t border-line px-6 py-14 md:px-12">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-2xl tracking-tight">Skills</h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
            Grouped by the work: models in production, the engineering around them, and the research bench.
          </p>
          <SkillBoard />
        </div>
      </section>

      <section id="work" className="border-t border-line px-6 py-14 md:px-12">
        <div className="mx-auto max-w-5xl">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-2xl tracking-tight">Work</h2>
            <Link href="/projects" className="text-sm text-burgundy-bright hover:text-ink">
              Open the write-ups
            </Link>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {works.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
