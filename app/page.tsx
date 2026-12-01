import Link from "next/link"
import { CardRail } from "@/components/CardRail"
import { GravityWell } from "@/components/GravityWell"
import { LayerPulse } from "@/components/LayerPulse"
import { RetrievalField } from "@/components/RetrievalField"
import { SkillBoard } from "@/components/SkillBoard"
import { WorkCard } from "@/components/WorkCard"
import {
  driveDownloadUrl,
  getProfile,
  getStory,
  listExperience,
  listFeaturedProjects,
  listShippedWorks,
} from "@/lib/text-content"

const stats = [
  { value: "3000+", label: "Government webpages indexed" },
  { value: "<4 s", label: "End-to-end answers on MHADA-Sathi" },
  { value: "6000+", label: "Lease PDFs turned into structured fields" },
  { value: "100+", label: "Concurrent users on the on-prem GPUs" },
]

export default function HomePage() {
  const profile = getProfile()
  const story = getStory()
  const shipped = listShippedWorks()
  const works = listFeaturedProjects()
  const experience = listExperience()
  const cv = driveDownloadUrl(profile.resume)
  const education = profile.education.split("\n").map((line) => line.trim()).filter(Boolean)

  return (
    <main id="content" className="px-6 pt-8 md:px-12">
      <section className="mx-auto grid max-w-6xl items-center gap-8 py-6 lg:grid-cols-[1.05fr_0.95fr] lg:py-8">
        <div>
          <p className="font-mono text-[11px] tracking-[0.2em] text-burgundy-bright uppercase">
            {profile.role} · {profile.location}
          </p>
          <h1 className="hero-rise mt-3 max-w-xl text-5xl tracking-tight md:text-6xl">{profile.name}</h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-ink md:text-lg">{profile.headline}</p>
          <p className="mt-3 text-sm text-muted">{profile.availability}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a className="btn-fill" href={cv}>
              Download my CV
            </a>
            <a className="btn-line" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
          </div>
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <a className="text-burgundy-bright hover:text-ink" href={profile.github} rel="noreferrer" target="_blank">
              GitHub
            </a>
            <a className="text-burgundy-bright hover:text-ink" href={profile.linkedin} rel="noreferrer" target="_blank">
              LinkedIn
            </a>
          </div>
        </div>
        <div className="relative aspect-[16/11] overflow-hidden rounded-3xl border border-line bg-page">
          <GravityWell />
        </div>
      </section>

      <section className="mx-auto max-w-6xl py-4">
        <CardRail label="intro" kicker="Now" title="The short version.">
          <article className="flex w-[min(84vw,340px)] shrink-0 snap-start flex-col rounded-2xl border border-line bg-card p-5">
            <p className="font-mono text-[11px] tracking-[0.16em] text-burgundy-bright uppercase">01 / Hello</p>
            <h2 className="mt-4 text-2xl tracking-tight">{profile.name}</h2>
            <p className="mt-2 text-sm text-muted">{profile.role}</p>
            <p className="mt-4 flex-1 text-sm leading-relaxed">{profile.headline}</p>
            <p className="mt-4 text-xs leading-relaxed text-muted">{education[0]}</p>
          </article>
          {shipped.map((piece, index) => (
            <article
              key={piece.slug}
              className="flex w-[min(84vw,340px)] shrink-0 snap-start flex-col rounded-2xl border border-line bg-card p-5"
            >
              <p className="font-mono text-[11px] tracking-[0.16em] text-burgundy-bright uppercase">
                {String(index + 2).padStart(2, "0")} / {piece.category || piece.year}
              </p>
              <h2 className="mt-4 text-2xl tracking-tight">{piece.title}</h2>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{piece.subtitle || piece.summary}</p>
              {piece.metrics[0] ? (
                <p className="mt-4 line-clamp-2 text-xs leading-relaxed text-burgundy-bright">
                  {piece.metrics
                    .slice(0, 2)
                    .map((metric) => `${metric.value} ${metric.label}`)
                    .join(" · ")}
                </p>
              ) : null}
              <Link href={`/projects/${piece.slug}`} className="mt-4 text-sm text-burgundy-bright hover:text-ink">
                Read case study
              </Link>
            </article>
          ))}
        </CardRail>
      </section>

      <section className="mx-auto max-w-6xl py-6">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <li key={stat.label} className="rounded-2xl border border-line bg-card px-5 py-4">
              <p className="text-3xl tracking-tight text-burgundy-bright">{stat.value}</p>
              <p className="mt-2 text-sm leading-snug text-muted">{stat.label}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl py-12">
        <p className="font-mono text-[11px] tracking-[0.16em] text-burgundy-bright uppercase">About me</p>
        <div className="mt-4 grid gap-4 lg:grid-cols-[260px_1fr]">
          <aside className="rounded-2xl border border-line bg-card p-5">
            <p className="text-3xl tracking-tight">SP</p>
            <p className="mt-4 text-sm">{profile.role}</p>
            <p className="mt-1 text-sm text-muted">Datasmith.ai</p>
            <p className="mt-6 text-sm">{profile.name}</p>
            <p className="mt-1 text-sm text-muted">{profile.location}</p>
          </aside>
          <div className="rounded-2xl border border-line bg-card p-6">
            <h2 className="text-2xl tracking-tight">Systems that answer, and can be checked.</h2>
            <p className="mt-4 text-sm leading-relaxed text-ink">{story.lede}</p>
            <div className="mt-6 space-y-4">
              {story.sections.map((section) => (
                <p key={section.title} className="text-sm leading-relaxed text-muted">
                  {section.body}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl py-8">
        <div className="grid items-center gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="font-mono text-[11px] tracking-[0.16em] text-burgundy-bright uppercase">01 / Selected work</p>
            <h2 className="mt-2 text-2xl tracking-tight">Shipped for people who rely on it.</h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
              Retrieval. One question draws the nearest sources in. The rest of the index stays put.
            </p>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-line bg-page">
            <RetrievalField />
          </div>
        </div>
        <div className="mt-6">
        <CardRail label="selected work">
            {shipped.map((piece, index) => (
              <WorkCard
                key={piece.slug}
                index={index + 1}
                kicker={piece.category || "Case study"}
                title={piece.title}
                body={piece.overview || piece.summary}
                tags={piece.tags}
                href={`/projects/${piece.slug}`}
              />
            ))}
          </CardRail>
        </div>
      </section>

      <section id="work" className="mx-auto max-w-6xl py-8">
        <CardRail label="public bench" kicker="02 / Public bench" title="Research and systems on GitHub.">
            {works.map((project, index) => (
              <WorkCard
                key={project.slug}
                index={index + 1}
                kicker={project.category || project.year}
                title={project.title}
                body={project.subtitle || project.summary}
                tags={project.tags}
                href={`/projects/${project.slug}`}
              />
            ))}
          </CardRail>
      </section>

      <section className="mx-auto max-w-6xl py-12">
        <p className="font-mono text-[11px] tracking-[0.16em] text-burgundy-bright uppercase">03 / Experience</p>
        <h2 className="mt-2 text-2xl tracking-tight">Professional experience</h2>
        <div className="mt-6 space-y-4">
          {experience.map((role, index) => (
            <article key={`${role.company}-${role.dates}`} className="rounded-2xl border border-line bg-card p-5">
              <p className="font-mono text-[11px] tracking-[0.14em] text-muted uppercase">
                {index + 1}. {role.company}
              </p>
              <h3 className="mt-2 text-lg tracking-tight">{role.title}</h3>
              <p className="mt-1 text-sm text-muted">
                {role.dates}
                {role.location ? ` · ${role.location}` : ""}
              </p>
              {role.summary ? <p className="mt-3 text-sm leading-relaxed text-muted">{role.summary}</p> : null}
              <div className="mt-4">
                {role.lines.map((line) =>
                  line.startsWith("- ") ? (
                    <p key={line} className="mt-2 pl-4 text-sm leading-relaxed before:mr-2 before:text-burgundy-bright before:content-['–']">
                      {line.slice(2)}
                    </p>
                  ) : (
                    <p key={line} className="mt-4 font-mono text-[11px] tracking-[0.14em] text-burgundy-bright uppercase">
                      {line}
                    </p>
                  ),
                )}
              </div>
            </article>
          ))}
          <article className="rounded-2xl border border-line bg-card p-5">
            <p className="font-mono text-[11px] tracking-[0.14em] text-muted uppercase">{experience.length + 1}. Education</p>
            <h3 className="mt-2 text-lg tracking-tight">B.Tech, Computer Science and Engineering</h3>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
              {education.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      <section id="skills" className="mx-auto max-w-6xl py-8">
        <div className="grid items-center gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="relative order-2 aspect-[16/10] overflow-hidden rounded-3xl border border-line bg-page lg:order-1">
            <LayerPulse />
          </div>
          <div className="order-1 lg:order-2">
            <p className="font-mono text-[11px] tracking-[0.16em] text-burgundy-bright uppercase">04 / Skills</p>
            <h2 className="mt-2 text-2xl tracking-tight">The stack I reach for</h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
              Inference. A request passes down the layers, from the model to the service around it.
            </p>
          </div>
        </div>
        <SkillBoard />
      </section>

      <section className="mx-auto max-w-6xl py-14">
        <div className="rounded-3xl border border-line bg-card px-6 py-12 text-center md:px-12">
          <h2 className="text-3xl tracking-tight">Let’s build something that ships.</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted">
            AI engineering roles, on-prem deployments, and agent systems. The résumé is the download above, and the inbox is open.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <a className="btn-fill" href={cv}>
              Download my CV
            </a>
            <a className="btn-line" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
            <a className="btn-line" href={profile.linkedin} rel="noreferrer" target="_blank">
              LinkedIn
            </a>
            <a className="btn-line" href={profile.github} rel="noreferrer" target="_blank">
              GitHub
            </a>
          </div>
        </div>
      </section>
    </main>
  )
}
