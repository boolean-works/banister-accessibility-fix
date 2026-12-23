import type { Metadata } from "next"
import Link from "next/link"
import { Checklist } from "./checklist"

export const metadata: Metadata = { title: "Manual accessibility checks", description: "The WCAG 2.2 checks an automated scanner can't do: keyboard order, screen reader names, captions, colour used alone and more." }

export default function ManualChecks() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold sm:text-4xl">Manual checks</h1>
      <p className="mt-3 max-w-3xl text-lg text-ink-2 prose-a">
        A scanner can tell that an image has alt text, not whether the alt text is right. It can&apos;t tell whether the tab order makes sense, whether a video&apos;s captions match what&apos;s said, or whether colour is the only way to tell two things apart. Do them on the same pages you scanned, then <Link href="/statement">update the statement</Link>.
      </p>
      <div className="mt-8"><Checklist /></div>
    </div>
  )
}
