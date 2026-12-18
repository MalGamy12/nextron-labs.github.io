import type React from "react"
import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { SITE_URL } from "@/lib/site"
import "./globals.css"

// Geist and Geist Mono, self-hosted (SIL Open Font License, see fonts/OFL-geist.txt) so builds and
// visitors never depend on Google Fonts. Both are cut down to Latin; Geist Mono to weights 400–600.
const geist = localFont({
  src: "./fonts/geist-latin.woff2",
  weight: "100 900",
  variable: "--font-geist",
  display: "swap",
})

const geistMono = localFont({
  src: "./fonts/geist-mono-latin.woff2",
  weight: "400 600",
  variable: "--font-geist-mono",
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
    <html lang="en" className={`dark ${geist.variable} ${geistMono.variable}`}>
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
