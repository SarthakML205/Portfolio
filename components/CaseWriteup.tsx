import type { WorkPiece } from "@/lib/text-content"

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

export function CaseWriteup({
  piece,
  heading = "h2",
}: {
  piece: WorkPiece
  heading?: "h1" | "h2"
}) {
  const Title = heading
  const eyebrow = [piece.index, piece.category, piece.year].filter(Boolean).join(" / ")
  const stack = (piece.stack || piece.tags.join(", "))
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
  const facts = [
    ["Role", piece.role],
    ["Context", piece.context],
    ["Year", piece.year],
  ].filter(([, value]) => value)

  return (
    <article id={piece.slug} className="scroll-mt-8">
      {eyebrow ? (
        <p className="font-mono text-[11px] tracking-[0.18em] text-burgundy-bright uppercase">{eyebrow}</p>
      ) : null}
      <Title className="mt-3 text-3xl tracking-tight md:text-4xl">{piece.title}</Title>
      {piece.subtitle ? <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink">{piece.subtitle}</p> : null}

      {facts.length > 0 || piece.live ? (
        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          {facts.map(([label, value]) => (
            <div key={label} className="border-t border-line pt-3">
              <dt className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">{label}</dt>
              <dd className="mt-1 text-sm">{value}</dd>
            </div>
          ))}
          {piece.live ? (
            <div className="border-t border-line pt-3">
              <dt className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">Live</dt>
              <dd className="mt-1 text-sm">
                <a href={piece.live} className="text-burgundy-bright hover:text-ink" rel="noreferrer" target="_blank">
                  {piece.liveLabel || piece.live}
                </a>
              </dd>
            </div>
          ) : null}
          {piece.github ? (
            <div className="border-t border-line pt-3">
              <dt className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">Code</dt>
              <dd className="mt-1 text-sm">
                <a href={piece.github} className="text-burgundy-bright hover:text-ink" rel="noreferrer" target="_blank">
                  GitHub
                </a>
              </dd>
            </div>
          ) : null}
        </dl>
      ) : null}

      {piece.metrics.length > 0 ? (
        <ul className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {piece.metrics.map((metric) => (
            <li key={`${metric.value}-${metric.label}`} className="rounded-2xl border border-line bg-card px-4 py-3">
              <p className="text-2xl tracking-tight text-burgundy-bright">{metric.value}</p>
              {metric.label ? <p className="mt-1 text-xs leading-snug text-muted">{metric.label}</p> : null}
            </li>
          ))}
        </ul>
      ) : null}

      {piece.overview ? (
        <section className="mt-8">
          <h3 className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase">Overview</h3>
          <Paragraphs text={piece.overview} />
        </section>
      ) : null}

      {stack.length > 0 ? (
        <section className="mt-8">
          <h3 className="font-mono text-[11px] tracking-[0.16em] text-muted uppercase">Stack</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {stack.map((item) => (
              <li key={item} className="rounded-full border border-line bg-card px-3 py-1 text-xs">
                {item}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {piece.problem ? (
        <section className="mt-8">
          <h3 className="text-xl tracking-tight">The problem</h3>
          <Paragraphs text={piece.problem} />
        </section>
      ) : null}

      {piece.built.length > 0 ? (
        <section className="mt-8">
          <h3 className="text-xl tracking-tight">What I built</h3>
          <ol className="mt-3 space-y-3">
            {piece.built.map((step, index) => (
              <li key={step} className="flex gap-3 text-sm leading-relaxed text-muted">
                <span className="font-mono text-xs text-burgundy-bright">{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {piece.outcome ? (
        <section className="mt-8">
          <h3 className="text-xl tracking-tight">Result</h3>
          <Paragraphs text={piece.outcome} />
        </section>
      ) : null}
    </article>
  )
}
