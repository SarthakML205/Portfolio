import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { listResearch, projectSlugs } from "@/lib/text-content"

function missing(request: NextRequest) {
  const url = request.nextUrl.clone()
  url.pathname = "/missing"
  return NextResponse.rewrite(url)
}

export function proxy(request: NextRequest) {
  const project = request.nextUrl.pathname.match(/^\/projects\/([^/]+)\/?$/)
  if (project) {
    const slug = decodeURIComponent(project[1])
    if (!projectSlugs().includes(slug)) return missing(request)
  }

  const research = request.nextUrl.pathname.match(/^\/research\/([^/]+)\/?$/)
  if (research) {
    const slug = decodeURIComponent(research[1])
    const published = listResearch().some((note) => note.slug === slug && note.status !== "coming-soon")
    if (!published) return missing(request)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/projects/:slug", "/research/:slug"],
}
