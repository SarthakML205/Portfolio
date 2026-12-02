import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { CaseWriteup } from "@/components/CaseWriteup"
import { getCaseStudy, listFeaturedProjects, listShippedWorks, projectSlugs } from "@/lib/text-content"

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
  return { title: study.title, description: study.subtitle || study.overview || study.summary || study.problem }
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

  const pool = study.lane === "shipped" ? listShippedWorks() : listFeaturedProjects()
  const others = pool.filter((project) => project.slug !== slug).slice(0, 3)

  return (
    <main id="content" className="px-6 pt-8">
      <Link href={study.lane === "shipped" ? `/#${study.slug}` : "/projects"} className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase hover:text-ink">
        ← Back
      </Link>
      <div className="mx-auto mt-8 max-w-3xl pb-8">
        {study.image ? (
          <Image
            src={study.image}
            alt=""
            width={1600}
            height={800}
            priority
            className="mb-8 aspect-[16/8] w-full rounded-2xl border border-line object-cover"
          />
        ) : null}
        <CaseWriteup piece={study} heading="h1" />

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

        {others.length > 0 ? (
          <section className="mt-14 border-t border-line pt-6">
            <h2 className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase">More work</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-3">
              {others.map((project) => (
                <li key={project.slug}>
                  <Link href={`/projects/${project.slug}`} className="block rounded-xl border border-line bg-card p-4 hover:border-burgundy-bright">
                    <p className="text-sm">{project.title}</p>
                    <p className="mt-2 font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
                      {[project.category, project.year].filter(Boolean).join(" · ")}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </main>
  )
}
