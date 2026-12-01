import Image from "next/image"
import Link from "next/link"
import { ProjectCard } from "@/components/ProjectCard"
import { getProfile, listAchievements, listFeaturedProjects } from "@/lib/text-content"

export default function HomePage() {
  const profile = getProfile()
  const achievements = listAchievements()
  const works = listFeaturedProjects()
  const focus = profile.focus.split(",").map((item) => item.trim()).filter(Boolean)
  const ticker = [...focus, ...focus, ...focus, ...focus]
  const groups = [
    ["Production", profile.production],
    ["Research", profile.research],
    ["Interface", profile.interface],
  ].filter(([, value]) => value)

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
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-2xl tracking-tight md:text-3xl">What I have shipped</h2>
          <p className="hidden max-w-xs text-right text-sm text-muted sm:block">
            Production systems first, then the public bench.
          </p>
        </div>
        <ul className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {achievements.map((item, index) => (
            <li
              key={item.title}
              className="reveal rounded-2xl border border-line bg-card p-5"
              style={{ animationDelay: `${index * 70}ms` }}
            >
              <div className="flex items-center gap-3">
                {item.icon ? (
                  <Image src={item.icon} alt="" width={48} height={48} className="h-12 w-12 rounded-xl object-cover" />
                ) : null}
                <p className="font-mono text-[11px] tracking-[0.16em] text-burgundy-bright uppercase">{item.metric}</p>
              </div>
              <h3 className="mt-4 text-lg tracking-tight">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-line px-6 py-14 md:px-12">
        <h2 className="text-2xl tracking-tight">How I work</h2>
        <p className="mt-4 max-w-xl text-sm leading-relaxed whitespace-pre-line text-muted">{profile.education}</p>
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          {groups.map(([label, value]) => (
            <div key={label}>
              <p className="font-mono text-[11px] tracking-[0.16em] text-burgundy-bright uppercase">{label}</p>
              <ul className="mt-4 space-y-2">
                {value.split(",").map((skill) => (
                  <li key={skill} className="border-b border-line pb-2 text-sm">
                    {skill.trim()}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section id="work" className="border-t border-line px-6 py-14 md:px-12">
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
      </section>
    </main>
  )
}
