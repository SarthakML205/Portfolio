import Link from "next/link"

type HeroProps = {
  name: string
  role: string
  headline: string
  location: string
  availability: string
}

export function Hero({ name, role, headline, location, availability }: HeroProps) {
  return (
    <section className="on-dark bg-hero text-hero-ink">
      <div className="mx-auto flex min-h-[78vh] max-w-5xl flex-col justify-end px-6 pt-16 pb-16 md:pb-24">
        <p
          className="hero-rise text-xs font-medium tracking-[0.22em] text-burgundy-bright uppercase"
          style={{ animationDelay: "0ms" }}
        >
          {role}
        </p>
        <h1
          className="hero-rise mt-4 max-w-4xl font-serif text-5xl leading-[1.05] tracking-tight md:text-7xl"
          style={{ animationDelay: "80ms" }}
        >
          {name}
        </h1>
        <p
          className="hero-rise mt-6 max-w-2xl text-lg leading-relaxed text-hero-muted md:text-xl"
          style={{ animationDelay: "160ms" }}
        >
          {headline}
        </p>
        <div className="hero-rule mt-8 h-px w-24 bg-burgundy-bright" />
        <div
          className="hero-rise mt-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
          style={{ animationDelay: "360ms" }}
        >
          <div className="flex flex-wrap gap-3">
            <Link
              href="/projects"
              className="inline-flex items-center justify-center bg-burgundy px-5 py-2.5 text-sm font-medium text-hero-ink transition-colors hover:bg-burgundy-deep"
            >
              View work
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center border border-white/25 px-5 py-2.5 text-sm font-medium text-hero-ink transition-colors hover:border-burgundy-bright"
            >
              Contact
            </Link>
          </div>
          <p className="text-sm text-hero-muted">
            {location}
            <span className="px-2 text-burgundy-bright" aria-hidden="true">
              /
            </span>
            {availability}
          </p>
        </div>
      </div>
    </section>
  )
}
