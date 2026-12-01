import Link from "next/link"

export default function NotFound() {
  return (
    <main id="content" className="mx-auto flex min-h-[60vh] w-full max-w-5xl flex-col justify-center px-6 py-20">
      <p className="text-xs font-medium tracking-[0.18em] text-burgundy uppercase">404</p>
      <h1 className="mt-4 max-w-xl font-serif text-4xl tracking-tight md:text-5xl">
        This page is not in the portfolio.
      </h1>
      <p className="mt-4 max-w-lg leading-relaxed text-muted">
        The address may be mistyped, or the page has been removed.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex w-fit items-center justify-center bg-burgundy px-5 py-2.5 text-sm font-medium text-hero-ink transition-colors hover:bg-burgundy-deep"
      >
        Back home
      </Link>
    </main>
  )
}
