import type { Metadata } from "next"
import Link from "next/link"
import { drivePreviewUrl, getProfile } from "@/lib/text-content"

export const metadata: Metadata = {
  title: "CV",
  description: "Resume and video introduction.",
}

export default function CvPage() {
  const profile = getProfile()
  const resume = profile.resume
  const video = profile.videoCv

  return (
    <main id="content" className="px-6 pt-16">
      <Link href="/about" className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase hover:text-ink">
        ← About
      </Link>
      <div className="mx-auto mt-8 max-w-4xl">
        <h1 className="text-3xl tracking-tight">CV</h1>
        <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted">
          The written resume and the video introduction. Both open from Google Drive.
        </p>

        {resume ? (
          <section id="resume" className="mt-10">
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-xl tracking-tight">Resume</h2>
              <a href={resume} className="text-sm text-burgundy-bright hover:text-ink" rel="noreferrer" target="_blank">
                Open the file
              </a>
            </div>
            <iframe
              title="Sarthak Pandey resume"
              src={drivePreviewUrl(resume)}
              className="mt-4 h-[78vh] w-full rounded-2xl border border-line bg-card"
            />
          </section>
        ) : null}

        {video ? (
          <section id="video" className="mt-14">
            <div className="flex items-end justify-between gap-4">
              <h2 className="text-xl tracking-tight">Video CV</h2>
              <a href={video} className="text-sm text-burgundy-bright hover:text-ink" rel="noreferrer" target="_blank">
                Open the video
              </a>
            </div>
            <iframe
              title="Sarthak Pandey video CV"
              src={drivePreviewUrl(video)}
              allow="autoplay"
              className="mt-4 aspect-video w-full rounded-2xl border border-line bg-black"
            />
          </section>
        ) : null}
      </div>
    </main>
  )
}
