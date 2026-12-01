"use client"

import Link from "next/link"
import { useState } from "react"
import type { Project } from "@/lib/text-content"

export function ProjectCard({ project }: { project: Project }) {
  const [playing, setPlaying] = useState(false)

  return (
    <article className="overflow-hidden rounded-2xl border border-white/10 bg-card transition duration-300 hover:-translate-y-1 hover:border-burgundy-bright/70">
      <div className="relative aspect-[16/10] bg-black">
        {playing && project.video ? null : <div className="card-field pointer-events-none absolute inset-0" aria-hidden="true" />}
        {playing && project.video ? (
          <video
            className="h-full w-full bg-black object-contain"
            src={`/media/${project.slug}`}
            controls
            autoPlay
            playsInline
          />
        ) : (
          <Link href={`/projects/${project.slug}`} className="flex h-full flex-col justify-between p-5">
            <p className="font-mono text-[11px] tracking-[0.16em] text-burgundy-bright uppercase">
              {project.year || "Project"}
            </p>
            <p className="max-w-[12rem] font-mono text-[11px] tracking-[0.14em] text-muted uppercase">
              {project.tags.slice(0, 2).join(" · ") || "Case study"}
            </p>
          </Link>
        )}
        {project.video && !playing ? (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="absolute right-3 bottom-3 rounded-full border border-white/15 bg-black/70 px-3 py-1 text-xs text-ink backdrop-blur"
            aria-label={`Play demo of ${project.title}`}
          >
            Play demo
          </button>
        ) : null}
      </div>
      <div className="flex items-start justify-between gap-3 px-4 py-3">
        <div>
          <h3>
            <Link href={`/projects/${project.slug}`} className="text-sm hover:text-burgundy-bright">
              {project.title}
            </Link>
          </h3>
          <p className="mt-1 font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
            {project.tags.join(" · ")}
          </p>
        </div>
      </div>
    </article>
  )
}
