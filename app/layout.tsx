import type React from "react"
import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { SITE_URL } from "@/lib/site"
import "./globals.css"

// Fonts are self-hosted (SIL Open Font License) so builds and visitors never depend on Google Fonts.
const geist = localFont({
  src: "./fonts/geist-latin.woff2",
  weight: "100 900",
  variable: "--font-geist",
  display: "swap",
})

const instrument = localFont({
  src: [
    { path: "./fonts/instrument-serif-regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/instrument-serif-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-instrument",
  display: "swap",
})

const ibmPlexMono = localFont({
  src: [
    { path: "./fonts/ibm-plex-mono-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/ibm-plex-mono-500.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-ibm",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Nextron Labs — Research & open-source tools by Nextron Research",
    template: "%s · Nextron Labs",
  },
  description:
    "Nextron Labs is the workspace of the Nextron Research team: open-source tools, detection content, integrations and experiments.",
  openGraph: {
    type: "website",
    siteName: "Nextron Labs",
    images: ["/images/hero-art.jpg"],
  },
}

export const viewport: Viewport = {
  themeColor: "#080a0a",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`dark ${geist.variable} ${instrument.variable} ${ibmPlexMono.variable}`}>
      <body className="grain min-h-screen overflow-x-clip font-sans antialiased">
        <div className="relative flex min-h-screen flex-col">
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  )
}
