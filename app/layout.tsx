import type { Metadata } from "next"
import { Source_Sans_3, Source_Serif_4 } from "next/font/google"
import { Footer } from "@/components/Footer"
import { Nav } from "@/components/Nav"
import { PageTransition } from "@/components/PageTransition"
import { profile } from "@/content/site"
import "./globals.css"

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source-sans",
  display: "swap",
})

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-source-serif",
  display: "swap",
})

const title = `${profile.name} · ${profile.role}`

export const metadata: Metadata = {
  title: {
    default: title,
    template: `%s · ${profile.name}`,
  },
  description: profile.headline,
  ...(profile.siteUrl ? { metadataBase: new URL(profile.siteUrl) } : {}),
  openGraph: {
    title,
    description: profile.headline,
    type: "website",
  },
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sourceSans.variable} ${sourceSerif.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-page font-sans text-ink">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-surface focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        <Nav name={profile.name} />
        <PageTransition>{children}</PageTransition>
        <Footer />
      </body>
    </html>
  )
}
