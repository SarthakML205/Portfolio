"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import type { Project } from "@/lib/text-content"

export function ProjectCard({ project }: { project: Project }) {
  const [playing, setPlaying] = useState(false)

  return (
    <article className="overflow-hidden rounded-2xl border border-line bg-card transition duration-300 hover:-translate-y-1 hover:border-burgundy-bright/70">
      <div className="relative aspect-[16/10] bg-black">
        {playing && project.video ? null : (
          <>
            {project.image ? (
              <Image src={project.image} alt="" fill className="object-cover" sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw" />
            ) : (
              <div className="card-field pointer-events-none absolute inset-0" aria-hidden="true" />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/20" />
          </>
        )}
        {playing && project.video ? (
          <video
            className="h-full w-full bg-black object-contain"
            src={`/media/${project.slug}`}
            controls
            autoPlay
            playsInline
          />
        ) : (
          <Link href={`/projects/${project.slug}`} className="relative flex h-full flex-col justify-between p-5 text-white">
            <p className="font-mono text-[11px] tracking-[0.16em] text-[#f3d5db] uppercase">
              {[project.index, project.category, project.year].filter(Boolean).join(" / ") || "Project"}
            </p>
            <p className="max-w-[14rem] font-mono text-[11px] tracking-[0.14em] uppercase">
              {project.tags.slice(0, 2).join(" · ") || "Case study"}
            </p>
          </Link>
        )}
        {project.video && !playing ? (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="absolute right-3 bottom-3 rounded-full border border-white/20 bg-black/70 px-3 py-1 text-xs text-white backdrop-blur"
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
