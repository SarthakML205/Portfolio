import { getCaseStudy } from "@/lib/text-content"

type MediaContext = {
  params: Promise<{ slug: string }>
}

export async function GET(request: Request, context: MediaContext) {
  const { slug } = await context.params
  const study = getCaseStudy(slug)
  if (!study?.video) {
    return new Response("Not found", { status: 404 })
  }

  const range = request.headers.get("range")
  const upstream = await fetch(study.video, {
    headers: range ? { Range: range } : undefined,
    redirect: "follow",
  })

  const headers = new Headers()
  headers.set("Content-Type", "video/mp4")
  headers.set("Accept-Ranges", "bytes")
  headers.set("Cache-Control", "public, max-age=3600")
  const length = upstream.headers.get("content-length")
  if (length) headers.set("Content-Length", length)
  const contentRange = upstream.headers.get("content-range")
  if (contentRange) headers.set("Content-Range", contentRange)

  return new Response(upstream.body, { status: upstream.status, headers })
}
