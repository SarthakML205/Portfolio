export function PageHeader({
  eyebrow,
  title,
  lede,
}: {
  eyebrow: string
  title: string
  lede?: string
}) {
  return (
    <header className="border-b border-line">
      <div className="mx-auto max-w-5xl px-6 py-16 md:py-20">
        <p className="text-xs font-medium tracking-[0.18em] text-burgundy uppercase">
          {eyebrow}
        </p>
        <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight tracking-tight text-ink md:text-6xl">
          {title}
        </h1>
        {lede ? (
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{lede}</p>
        ) : null}
      </div>
    </header>
  )
}
