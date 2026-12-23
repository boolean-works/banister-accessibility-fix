import type { Metadata } from "next"
import { Suspense } from "react"
import { ScanClient } from "./scan-client"

export const metadata: Metadata = { title: "Scan a website", description: "Scan up to 5 pages of any public website for WCAG 2.2 AA failures with axe-core in headless Chromium." }

export default function ScanPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Suspense fallback={<p>Loading the scanner…</p>}><ScanClient /></Suspense>
    </div>
  )
}
