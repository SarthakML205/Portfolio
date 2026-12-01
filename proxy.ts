import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { projects } from "@/content/site"

export function proxy(request: NextRequest) {
  const match = request.nextUrl.pathname.match(/^\/projects\/([^/]+)\/?$/)
  if (!match) {
    return NextResponse.next()
  }

  const slug = decodeURIComponent(match[1])
  const known = projects.some((project) => project.slug === slug)
  if (known) {
    return NextResponse.next()
  }

  const url = request.nextUrl.clone()
  url.pathname = "/missing"
  return NextResponse.rewrite(url)
}

export const config = {
  matcher: "/projects/:slug",
}
