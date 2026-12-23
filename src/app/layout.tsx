import type { Metadata, Viewport } from "next"
import { Fira_Code, Lexend, Source_Sans_3 } from "next/font/google"
import { Footer, Header } from "@/components/site-chrome"
import "./globals.css"

const lexend = Lexend({ subsets: ["latin"], variable: "--font-lexend", display: "swap" })
const source = Source_Sans_3({ subsets: ["latin"], variable: "--font-source", display: "swap" })
const fira = Fira_Code({ subsets: ["latin"], variable: "--font-fira", display: "swap" })

import { SITE } from "@/lib/site"

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Banister · Website accessibility audit and code fixes", template: "%s · Banister" },
  description: "Scan any website with axe-core in a real browser. Failures grouped by WCAG 2.2 success criterion, with a plain-English explanation and the code fix for each, a manual checklist, and an accessibility statement filled from the scan.",
  openGraph: { type: "website", siteName: "Banister", images: ["/og.png"] },
  icons: { icon: "/icon.svg" },
}

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#14213d" }

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${lexend.variable} ${source.variable} ${fira.variable}`}>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
