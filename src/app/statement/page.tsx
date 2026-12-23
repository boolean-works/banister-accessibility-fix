import type { Metadata } from "next"
import { Suspense } from "react"
import { StatementClient } from "./statement-client"

export const metadata: Metadata = { title: "Accessibility statement generator", description: "An accessibility statement in the W3C WAI structure, filled from a Banister scan. Never claims compliance." }

export default function StatementPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold sm:text-4xl">Accessibility statement</h1>
      <p className="mt-3 max-w-3xl text-lg text-ink-2 prose-a">
        A statement tells visitors how accessible the site is, what&apos;s still broken, and how to reach you if something blocks them. This one follows the structure the <a href="https://www.w3.org/WAI/planning/statements/">W3C Web Accessibility Initiative</a> recommends, and fills the known issues from the scan. Read it and edit it before you publish it: it&apos;s a draft, not legal advice.
      </p>
      <div className="mt-8"><Suspense fallback={<p>Loading…</p>}><StatementClient /></Suspense></div>
    </div>
  )
}
