import type { Metadata } from "next"
import Link from "next/link"
import { listResearch } from "@/lib/text-content"

export const metadata: Metadata = {
  title: "Research",
  description: "Research notes. The shelf is still being written.",
}

export default function ResearchPage() {
  const notes = listResearch()

  return (
    <main id="content" className="px-6 pt-8">
      <Link href="/" className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase hover:text-ink">
        ← Back
      </Link>
      <div className="mx-auto mt-8 max-w-xl">
        <h1 className="text-2xl tracking-tight">Research insights</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Notes on agents, retrieval, and evaluation. No schedule yet.
        </p>
        <ul className="mt-8 border-t border-white/10">
          {notes.map((note, index) => {
            const label = String(notes.length - index).padStart(3, "0")
            const row = (
              <span className="flex items-baseline gap-4 py-4">
                <span className="flex-1 text-sm">{note.title}</span>
                <span className="font-mono text-[11px] text-muted">{label}</span>
              </span>
            )
            return (
              <li key={note.slug} className="border-b border-white/10">
                {note.status === "coming-soon" ? (
                  row
                ) : (
                  <Link href={`/research/${note.slug}`} className="block hover:text-burgundy-bright">
                    {row}
                  </Link>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </main>
  )
}
