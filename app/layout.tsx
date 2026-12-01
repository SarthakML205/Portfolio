import type { Metadata } from "next"
import { IBM_Plex_Mono, Source_Sans_3 } from "next/font/google"
import { Dock } from "@/components/Dock"
import { PageTransition } from "@/components/PageTransition"
import { getProfile } from "@/lib/text-content"
import "./globals.css"

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source-sans",
  display: "swap",
})

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
})

export function generateMetadata(): Metadata {
  const profile = getProfile()
  const title = `${profile.name} · ${profile.role}`
  return {
    title: {
      default: title,
      template: `%s · ${profile.name}`,
    },
    description: profile.headline,
    openGraph: {
      title,
      description: profile.headline,
      type: "website",
    },
  }
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  const profile = getProfile()

  return (
    <html lang="en" className={`${sourceSans.variable} ${plexMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-page font-sans text-ink">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-card focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        <PageTransition>{children}</PageTransition>
        <footer className="px-6 pt-8 pb-24 text-center text-xs text-muted">
          <a href={`mailto:${profile.email}`} className="hover:text-ink">
            {profile.email}
          </a>
        </footer>
        <Dock />
      </body>
    </html>
  )
}
