import Link from "next/link"

export default function NotFound() {
  return (
    <main id="content" className="mx-auto flex min-h-[60vh] w-full max-w-xl flex-col justify-center px-6 py-20">
      <p className="font-mono text-[11px] tracking-[0.18em] text-burgundy-bright uppercase">404</p>
      <h1 className="mt-4 text-3xl tracking-tight">This page is not on the site.</h1>
      <p className="mt-4 text-sm leading-relaxed text-muted">
        The address may be mistyped, or the page has been removed.
      </p>
      <Link
        href="/"
        className="mt-8 w-fit rounded-full bg-white px-4 py-2 text-sm font-medium text-black hover:bg-burgundy-bright"
      >
        Back home
      </Link>
    </main>
  )
}
