import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ReportView } from "@/components/report-view"
import { SAMPLE } from "@/content/samples"

export function generateStaticParams() { return [{ which: "before" }, { which: "after" }] }

export async function generateMetadata({ params }: PageProps<"/report/[which]">): Promise<Metadata> {
  const { which } = await params
  return { title: which === "after" ? "Sample report: after code fixes" : "Sample report: site as built" }
}

export default async function SampleReport({ params }: PageProps<"/report/[which]">) {
  const { which } = await params
  if (which !== "before" && which !== "after") notFound()
  const s = SAMPLE[which]
  const other = which === "before" ? "after" : "before"
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="mb-4 rounded-md border border-line bg-card px-3 py-2 text-sm prose-a">
        A real scan of the <strong>{SAMPLE.group}</strong> sample site ({SAMPLE.city}, fictional), branch <code>{s.branch}</code>. <Link href={`/report/${other}`}>See the {other === "after" ? "report after the code fixes" : "report for the site as built"}</Link> · <Link href="/compare">Compare</Link> · <Link href={`/scan?url=${encodeURIComponent(s.url)}`}>Scan it again now</Link>
      </p>
      <ReportView report={s.report} h1 />
    </div>
  )
}
