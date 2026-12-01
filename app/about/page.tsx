import type { Metadata } from "next"
import Link from "next/link"
import { getProfile, getStory, listExperience } from "@/lib/text-content"

export const metadata: Metadata = {
  title: "About",
}

function Paragraphs({ text }: { text: string }) {
  const parts = text.split(/\n\n+/).map((part) => part.trim()).filter(Boolean)
  return (
    <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted">
      {parts.map((part) => (
        <p key={part}>{part}</p>
      ))}
    </div>
  )
}

export default function AboutPage() {
  const profile = getProfile()
  const story = getStory()
  const experience = listExperience()
  const skills = profile.skills.split(",").map((item) => item.trim()).filter(Boolean)
  const education = profile.education.split("\n").map((item) => item.trim()).filter(Boolean)
  const dossier = [
    ["Function", profile.role],
    ["Based", profile.location],
    ["Now", profile.availability],
    ["Email", profile.email],
  ]

  return (
    <main id="content" className="px-6 pt-8">
      <Link href="/" className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase hover:text-ink">
        ← Back
      </Link>
      <div className="mx-auto mt-8 max-w-xl">
        <h1 className="text-2xl tracking-tight">About</h1>
        <dl className="mt-8 divide-y divide-line border-y border-line">
          {dossier.map(([label, value]) => (
            <div key={label} className="grid grid-cols-[8rem_1fr] gap-3 py-3 text-sm">
              <dt className="font-mono text-[10px] tracking-[0.16em] text-burgundy-bright uppercase">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-8 text-sm leading-relaxed text-ink">{story.lede}</p>

        <section className="mt-10 rounded-2xl border border-line bg-card p-5">
          <h2 className="font-mono text-[11px] tracking-[0.16em] text-burgundy-bright uppercase">Documents</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            The resume and the video introduction render on their own page.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/cv#resume" className="btn-fill">
              Resume
            </Link>
            <Link href="/cv#video" className="btn-line">
              Video CV
            </Link>
            <a href={profile.linkedin} className="btn-line" rel="noreferrer" target="_blank">
              LinkedIn
            </a>
            <a href={profile.github} className="btn-line" rel="noreferrer" target="_blank">
              GitHub
            </a>
          </div>
        </section>

        <div className="mt-10 space-y-10">
          {story.sections.map((section, index) => (
            <section key={section.title}>
              <h2 className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase">
                {String(index + 1).padStart(2, "0")} / {section.title}
              </h2>
              <Paragraphs text={section.body} />
            </section>
          ))}
        </div>

        <section className="mt-14">
          <h2 className="text-xl tracking-tight">Experience</h2>
          <div className="mt-6 space-y-10">
            {experience.map((role) => (
              <article key={`${role.company}-${role.dates}`}>
                <p className="font-mono text-[11px] tracking-[0.14em] text-muted uppercase">{role.dates}</p>
                <h3 className="mt-2 text-lg">{role.title}</h3>
                <p className="mt-1 text-sm text-muted">
                  {role.company} · {role.location}
                </p>
                {role.summary ? <p className="mt-3 text-sm leading-relaxed text-muted">{role.summary}</p> : null}
                <div className="mt-4">
                  {role.lines.map((line) =>
                    line.startsWith("- ") ? (
                      <p key={line} className="mt-2 pl-4 text-sm leading-relaxed text-ink before:mr-2 before:text-burgundy-bright before:content-['–']">
                        {line.slice(2)}
                      </p>
                    ) : (
                      <p key={line} className="mt-4 font-mono text-[11px] tracking-[0.14em] text-burgundy-bright uppercase">
                        {line}
                      </p>
                    ),
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-14">
          <h2 className="text-xl tracking-tight">Education</h2>
          <ul className="mt-4 space-y-2 text-sm leading-relaxed text-muted">
            {education.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>

        <section className="mt-14">
          <h2 className="text-xl tracking-tight">Skills</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {skills.map((skill) => (
              <li key={skill} className="rounded-full border border-line px-3 py-1 font-mono text-[11px] tracking-[0.08em] text-muted uppercase">
                {skill}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  )
}
