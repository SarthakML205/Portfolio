import type { Experience } from "@/content/site"

export function ExperienceList({
  items,
  detailed,
}: {
  items: Experience[]
  detailed: boolean
}) {
  return (
    <div className="border-b border-line">
      {items.map((item) => (
        <article
          key={`${item.company}-${item.dates}`}
          className="grid gap-2 border-t border-line py-6 md:grid-cols-[11rem_1fr] md:gap-8"
        >
          <p className="text-sm text-muted">{item.dates}</p>
          <div>
            <h3 className="font-serif text-2xl tracking-tight">{item.title}</h3>
            <p className="mt-1 text-sm text-muted">
              {item.company} · {item.location}
            </p>
            {detailed ? (
              <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed marker:text-burgundy">
                {item.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            ) : null}
          </div>
        </article>
      ))}
    </div>
  )
}
