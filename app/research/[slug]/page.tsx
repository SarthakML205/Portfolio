import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getResearch, listResearch } from "@/lib/text-content"

type ResearchPageProps = {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  const published = listResearch().filter((note) => note.status !== "coming-soon")
  if (published.length === 0) return [{ slug: "coming-soon" }]
  return published.map((note) => ({ slug: note.slug }))
}

export async function generateMetadata({ params }: ResearchPageProps): Promise<Metadata> {
  const { slug } = await params
  const note = getResearch(slug)
  if (!note) return { title: "Research" }
  return { title: note.title, description: note.summary }
}

export default async function ResearchNotePage({ params }: ResearchPageProps) {
  const { slug } = await params
  const note = getResearch(slug)
  if (!note) notFound()

  const parts = note.body.split(/\n\n+/).map((part) => part.trim()).filter(Boolean)

  return (
    <main id="content" className="px-6 pt-8">
      <Link href="/research" className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase hover:text-ink">
        ← Back
      </Link>
      <article className="mx-auto mt-8 max-w-xl">
        <h1 className="text-2xl tracking-tight">{note.title}</h1>
        {note.summary ? <p className="mt-4 text-sm leading-relaxed text-muted">{note.summary}</p> : null}
        <div className="mt-6 space-y-3 text-sm leading-relaxed">
          {parts.map((part) => (
            <p key={part}>{part}</p>
          ))}
        </div>
      </article>
    </main>
  )
}
