import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { Reveal } from "@/components/Reveal"
import { projects } from "@/content/site"
import { getProject, getProjectNeighbors } from "@/lib/content"

type ProjectPageProps = {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }))
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) {
    return { title: "Project" }
  }
  return {
    title: project.title,
    description: project.summary,
  }
}

export default function ProjectPage({ params }: ProjectPageProps) {
  return (
    <Suspense fallback={<ProjectFallback />}>
      <ProjectArticle params={params} />
    </Suspense>
  )
}

function ProjectFallback() {
  return (
    <main id="content" className="mx-auto min-h-[60vh] w-full max-w-5xl px-6 py-20">
      <p className="text-sm text-muted">Loading project…</p>
    </main>
  )
}

async function ProjectArticle({ params }: ProjectPageProps) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) {
    notFound()
  }

  const { previous, next } = getProjectNeighbors(project.slug)
  const sections = [
    { title: "Problem", paragraphs: project.problem },
    { title: "Approach", paragraphs: project.approach },
    { title: "Outcome", paragraphs: project.outcome },
  ]

  return (
    <main id="content">
      <article>
        <header className="border-b border-line">
          <div className="mx-auto max-w-5xl px-6 py-16 md:py-20">
            <Link
              href="/projects"
              className="text-sm text-burgundy underline decoration-burgundy/40 underline-offset-4 hover:decoration-burgundy"
            >
              All projects
            </Link>
            <p className="mt-8 text-xs font-medium tracking-[0.18em] text-burgundy uppercase">
              {project.year}
            </p>
            <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight tracking-tight md:text-6xl">
              {project.title}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{project.summary}</p>
            <dl className="mt-10 grid gap-6 border-t border-line pt-6 sm:grid-cols-3">
              <div>
                <dt className="text-xs tracking-[0.16em] text-muted uppercase">Role</dt>
                <dd className="mt-2">{project.role}</dd>
              </div>
              <div>
                <dt className="text-xs tracking-[0.16em] text-muted uppercase">Year</dt>
                <dd className="mt-2">{project.year}</dd>
              </div>
              <div>
                <dt className="text-xs tracking-[0.16em] text-muted uppercase">Tags</dt>
                <dd className="mt-2">{project.tags.join(", ")}</dd>
              </div>
            </dl>
          </div>
        </header>

        <div className="mx-auto max-w-5xl px-6 py-16">
          <div className="max-w-3xl space-y-14">
            {sections.map((section) => (
              <Reveal key={section.title}>
                <section aria-labelledby={`${project.slug}-${section.title}`}>
                  <h2
                    id={`${project.slug}-${section.title}`}
                    className="font-serif text-3xl tracking-tight"
                  >
                    {section.title}
                  </h2>
                  <div className="mt-4 space-y-4 text-lg leading-relaxed">
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                </section>
              </Reveal>
            ))}
          </div>

          {project.links && project.links.length > 0 ? (
            <Reveal>
              <section className="mt-14" aria-labelledby="project-links">
                <h2 id="project-links" className="font-serif text-3xl tracking-tight">
                  Links
                </h2>
                <ul className="mt-4 flex flex-col gap-2">
                  {project.links.map((link) => (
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
              </section>
            </Reveal>
          ) : null}

          <nav aria-label="More projects" className="mt-16 grid gap-6 border-t border-line pt-8 sm:grid-cols-2">
            {previous ? (
              <Link href={`/projects/${previous.slug}`} className="group block">
                <p className="text-xs tracking-[0.16em] text-muted uppercase">Previous</p>
                <p className="mt-2 font-serif text-2xl tracking-tight group-hover:text-burgundy">
                  {previous.title}
                </p>
              </Link>
            ) : null}
            {next ? (
              <Link
                href={`/projects/${next.slug}`}
                className={
                  previous
                    ? "group block sm:text-right"
                    : "group block sm:col-start-2 sm:text-right"
                }
              >
                <p className="text-xs tracking-[0.16em] text-muted uppercase">Next</p>
                <p className="mt-2 font-serif text-2xl tracking-tight group-hover:text-burgundy">
                  {next.title}
                </p>
              </Link>
            ) : null}
          </nav>
        </div>
      </article>
    </main>
  )
}
