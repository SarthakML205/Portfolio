import Link from "next/link"
import { CardMotion } from "@/components/CardMotion"

export function WorkCard({
  index,
  slug,
  kicker,
  title,
  body,
  tags,
  href,
}: {
  index: number
  slug: string
  kicker: string
  title: string
  body: string
  tags: string[]
  href: string
}) {
  return (
    <article className="flex w-[min(84vw,360px)] shrink-0 snap-start flex-col rounded-2xl border border-line bg-card p-5">
      <CardMotion slug={slug} />
      <p className="font-mono text-[11px] tracking-[0.16em] text-burgundy-bright uppercase">
        {String(index).padStart(2, "0")} / {kicker}
      </p>
      <h3 className="mt-3 text-xl tracking-tight">{title}</h3>
      <p className="mt-2 line-clamp-4 flex-1 text-sm leading-relaxed text-muted">{body}</p>
      {tags.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {tags.slice(0, 3).map((tag) => (
            <li key={tag} className="rounded-full border border-line px-2.5 py-1 text-xs">
              {tag}
            </li>
          ))}
        </ul>
      ) : null}
      <Link href={href} className="mt-4 text-sm text-burgundy-bright hover:text-ink">
        Read case study
      </Link>
    </article>
  )
}
