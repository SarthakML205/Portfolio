import type { Metadata } from "next"
import { IBM_Plex_Mono, Noto_Sans_Devanagari, Source_Sans_3 } from "next/font/google"
import Script from "next/script"
import { Dock } from "@/components/Dock"
import { PageTransition } from "@/components/PageTransition"
import { getProfile } from "@/lib/text-content"
import pkg from "../package.json"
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

const devanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400"],
  variable: "--font-deva",
  display: "swap",
  preload: false,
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
    <html lang="en" data-theme="dark" suppressHydrationWarning className={`${sourceSans.variable} ${plexMono.variable} ${devanagari.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-page font-sans text-ink">
        <Script id="theme-init" strategy="beforeInteractive">
          {`(function(){try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t;}catch(e){}})();`}
        </Script>
        <div className="bg-motion" aria-hidden="true">
          <div className="bg-grid" />
        </div>
        <div className="relative z-10 flex min-h-full flex-1 flex-col">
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
            <span className="mx-2" aria-hidden="true">·</span>
            <span className="font-mono">v{pkg.version}</span>
          </footer>
        </div>
        <Dock />
      </body>
    </html>
  )
}
