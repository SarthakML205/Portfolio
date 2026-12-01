import { projects, type Project } from "@/content/site"

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug)
}

export function getFeaturedProjects(): Project[] {
  const featured = projects.filter((project) => project.featured)
  if (featured.length > 0) {
    return featured
  }
  return projects.slice(0, 2)
}

export function getProjectIndex(slug: string): number {
  return projects.findIndex((project) => project.slug === slug)
}

export function getProjectNeighbors(slug: string): {
  previous?: Project
  next?: Project
} {
  const index = getProjectIndex(slug)
  if (index < 0) {
    return {}
  }
  return {
    previous: projects[index - 1],
    next: projects[index + 1],
  }
}
