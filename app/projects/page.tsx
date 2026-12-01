import type { Metadata } from "next"
import Link from "next/link"
import { ProjectCard } from "@/components/ProjectCard"
import { listFeaturedProjects } from "@/lib/text-content"

export const metadata: Metadata = {
  title: "Works",
  description: "Five public systems, written as case studies.",
}

export default function ProjectsPage() {
  const projects = listFeaturedProjects()

  return (
    <main id="content" className="px-6 pt-8">
      <Link href="/" className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase hover:text-ink">
        ← Back
      </Link>
      <h1 className="mt-8 text-2xl tracking-tight">Works</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
        Five systems from the public bench. Each card opens a full write-up. A demo button means the repository includes a video.
      </p>
      <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {projects.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>
    </main>
  )
}
