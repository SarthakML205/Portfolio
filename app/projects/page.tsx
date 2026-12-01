import type { Metadata } from "next"
import { PageHeader } from "@/components/PageHeader"
import { ProjectCard } from "@/components/ProjectCard"
import { Reveal } from "@/components/Reveal"
import { projects, projectsIntro } from "@/content/site"

export const metadata: Metadata = {
  title: "Projects",
  description: projectsIntro,
}

export default function ProjectsPage() {
  return (
    <main id="content">
      <PageHeader
        eyebrow="Selected work"
        title="Projects"
        lede={projectsIntro}
      />
      <div className="mx-auto max-w-5xl px-6 py-16">
        <div className="grid gap-6 md:grid-cols-2">
          {projects.map((project) => (
            <Reveal key={project.slug} className="h-full">
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
      </div>
    </main>
  )
}
