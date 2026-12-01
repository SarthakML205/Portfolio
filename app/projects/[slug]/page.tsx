import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { getCaseStudy, listFeaturedProjects, projectSlugs } from "@/lib/text-content"

type ProjectPageProps = {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return projectSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params
  const study = getCaseStudy(slug)
  if (!study) return { title: "Project" }
  return { title: study.title, description: study.summary || study.problem }
}

function Paragraphs({ text }: { text: string }) {
  const parts = text.split(/\n\n+/).map((part) => part.trim()).filter(Boolean)
  return (
    <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted">
      {parts.map((part) => (
        <p key={part}>{part}</p>
      ))}
    </div>
  )
}

export default function ProjectPage({ params }: ProjectPageProps) {
  return (
    <Suspense fallback={<main id="content" className="px-6 py-16 text-sm text-muted">Loading project…</main>}>
      <ProjectArticle params={params} />
    </Suspense>
  )
}

async function ProjectArticle({ params }: ProjectPageProps) {
  const { slug } = await params
  const study = getCaseStudy(slug)
  if (!study) notFound()

  const others = listFeaturedProjects().filter((project) => project.slug !== slug).slice(0, 3)
  const sections = [
    { title: "Problem", text: study.problem },
    { title: "Approach", text: study.approach },
    { title: "Outcome", text: study.outcome },
  ].filter((section) => section.text)

  return (
    <main id="content" className="px-6 pt-8">
      <Link href="/projects" className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase hover:text-ink">
        ← Back
      </Link>
      <article className="mx-auto mt-8 max-w-3xl">
        {study.image ? (
          <Image
            src={study.image}
            alt=""
            width={1600}
            height={800}
            className="mt-6 aspect-[16/8] w-full rounded-2xl border border-line object-cover"
          />
        ) : null}
        <p className="mt-6 font-mono text-[11px] tracking-[0.18em] text-burgundy-bright uppercase">{study.year}</p>
        <h1 className="mt-3 text-3xl tracking-tight md:text-4xl">{study.title}</h1>
        {study.summary ? <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">{study.summary}</p> : null}

        {study.highlights.length > 0 ? (
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {study.highlights.map((item) => (
              <li key={item} className="rounded-xl border border-line bg-card px-4 py-3 text-sm leading-relaxed">
                {item.replace(/^- /, "")}
              </li>
            ))}
          </ul>
        ) : null}

        <dl className="mt-8 grid gap-4 border-y border-line py-5 sm:grid-cols-2">
          {study.role ? (
            <div>
              <dt className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">Role</dt>
              <dd className="mt-1 text-sm">{study.role}</dd>
            </div>
          ) : null}
          {study.stack ? (
            <div>
              <dt className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">Stack</dt>
              <dd className="mt-1 text-sm">{study.stack}</dd>
            </div>
          ) : null}
          {study.tags.length > 0 ? (
            <div>
              <dt className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">Tags</dt>
              <dd className="mt-1 text-sm">{study.tags.join(", ")}</dd>
            </div>
          ) : null}
          {study.github ? (
            <div>
              <dt className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">Code</dt>
              <dd className="mt-1 text-sm">
                <a href={study.github} className="text-burgundy-bright hover:text-ink" rel="noreferrer" target="_blank">
                  GitHub
                </a>
              </dd>
            </div>
          ) : null}
        </dl>

        {study.video ? (
          <video
            className="mt-8 w-full rounded-2xl border border-line bg-black"
            controls
            playsInline
            preload="metadata"
            src={`/media/${study.slug}`}
          >
            <a href={study.video}>Watch the demo</a>
          </video>
        ) : null}

        <div className="mt-10 space-y-10">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-xl tracking-tight">{section.title}</h2>
              <Paragraphs text={section.text} />
            </section>
          ))}
        </div>

        {others.length > 0 ? (
          <section className="mt-14 border-t border-line pt-6">
            <h2 className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase">More work</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-3">
              {others.map((project) => (
                <li key={project.slug}>
                  <Link href={`/projects/${project.slug}`} className="block rounded-xl border border-line p-4 hover:border-burgundy-bright">
                    <p className="text-sm">{project.title}</p>
                    <p className="mt-2 font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
                      {project.tags.slice(0, 2).join(" · ")}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </article>
    </main>
  )
}
