import Link from "next/link"
import type { Project } from "@/content/site"
import { getProjectIndex } from "@/lib/content"

export function ProjectCard({ project }: { project: Project }) {
  const index = getProjectIndex(project.slug)
  const number = String(index + 1).padStart(2, "0")

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group flex h-full flex-col border border-line bg-surface p-6 transition duration-300 hover:-translate-y-1 hover:border-burgundy"
    >
      <div className="flex items-center justify-between text-xs tracking-[0.16em] text-muted uppercase">
        <span>{number}</span>
        <span>{project.year}</span>
      </div>
      <h3 className="mt-8 font-serif text-2xl tracking-tight text-ink transition-colors group-hover:text-burgundy">
        {project.title}
      </h3>
      <p className="mt-3 flex-1 leading-relaxed text-muted">{project.summary}</p>
      <p className="mt-6 text-sm text-ink">{project.role}</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {project.tags.map((tag) => (
          <li key={tag} className="border border-line px-2 py-0.5 text-xs text-muted">
            {tag}
          </li>
        ))}
      </ul>
      <p className="mt-6 text-sm text-burgundy">View case study</p>
    </Link>
  )
}
