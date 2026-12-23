import type { Metadata } from "next"
import Link from "next/link"
import { SAMPLE } from "@/content/samples"
import { pathOf, summarise } from "@/lib/report"
import { CRITERIA } from "@/lib/wcag"

export const metadata: Metadata = { title: "Before and after: sample restaurant site", description: "The same fictional Chicago restaurant site scanned as built and after code fixes, criterion by criterion." }

const FIXES = [
  ["1.1.1", "Alt text on images that carry meaning; alt=\"\" on decorative ones"],
  ["1.3.1", "Real headings, lists and a table for opening hours; labels tied to fields"],
  ["1.4.1", "Menu markers and form errors in text, not colour alone; underlined links"],
  ["1.4.3", "Two colour tokens darkened: grey text 2.4:1 → 6.1:1, white on orange 2.9:1 → 5.2:1"],
  ["1.4.4", "Pinch zoom turned back on"],
  ["2.1.1", "Clickable divs replaced with buttons; menu tabs work with arrow keys"],
  ["2.2.2", "Carousel no longer autoplays"],
  ["2.4.1", "Skip link and a main landmark"],
  ["2.4.4", "Icon links named; \"Read more\" and \"Click here\" rewritten"],
  ["2.4.7", "Visible focus outline (it was removed in CSS)"],
  ["2.5.8", "Time slots grown from 20px to 44px"],
  ["3.1.1", "lang=\"en-US\" on the page"],
  ["3.3.1", "Error messages in text, tied to fields, with a summary that takes focus"],
  ["4.1.2", "Names on the select, map frames, icon link and carousel controls"],
]

export default function Compare() {
  const b = summarise(SAMPLE.before.report)
  const a = summarise(SAMPLE.after.report)
  const ids = [...new Set([...b.failingCriteria.map((g) => g.sc.id), ...a.failingCriteria.map((g) => g.sc.id)])].sort((x, y) => x.localeCompare(y, "en", { numeric: true }))
  const count = (s: typeof b, id: string) => s.failingCriteria.find((g) => g.sc.id === id)?.count ?? 0
  const pages = SAMPLE.before.report.pages.map((p) => {
    const path = pathOf(p.url)
    const after = SAMPLE.after.report.pages.find((q) => pathOf(q.url) === path)
    const n = (pg?: typeof p) => pg ? pg.violations.filter((v) => v.tags.some((t) => /^wcag\d/.test(t))).reduce((k, v) => k + v.nodes.length, 0) : null
    return { path, before: n(p), after: n(after) }
  })
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-sm font-semibold uppercase tracking-wide text-rail">Before and after</p>
      <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">{SAMPLE.group}: {b.wcagIssues} automated failures as built, {a.wcagIssues} after the code fixes</h1>
      <p className="mt-3 max-w-3xl text-lg text-ink-2 prose-a">
        One fictional Chicago restaurant group site, built twice. <a href={SAMPLE.repo}>Branch <code>main</code></a> has the problems a typical template site ships with. Branch <code>fixed</code> fixes them in the code, with no overlay widget. {b.date === a.date ? <>Banister scanned both on {b.date} (UTC)</> : <>Banister scanned the site as built on {b.date} and the fixed site on {a.date} (UTC)</>}: {b.pagesTested} pages each, axe-core {SAMPLE.before.report.engine.axe} in {SAMPLE.before.report.engine.browser}.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {([["As built", "before", b, SAMPLE.before], ["After code fixes", "after", a, SAMPLE.after]] as const).map(([title, key, s, site]) => (
          <section key={key} aria-labelledby={`h-${key}`} className={`rounded-xl border p-5 ${s.wcagIssues ? "border-fail/30 bg-card" : "border-pass/40 bg-pass-bg"}`}>
            <h2 id={`h-${key}`} className="text-xl font-semibold">{title}</h2>
            <p className={`mt-2 font-display text-5xl font-semibold ${s.wcagIssues ? "text-fail" : "text-pass"}`}>{s.wcagIssues}</p>
            <p className="text-ink-2">automated WCAG 2.2 AA failures{s.failingCriteria.length ? ` across ${s.failingCriteria.length} success ${s.failingCriteria.length === 1 ? "criterion" : "criteria"}` : ` on the same ${s.pagesTested} pages`}</p>
            <ul className="mt-4 space-y-1 prose-a">
              <li><Link href={`/report/${key}`}>Full report</Link></li>
              <li><a href={site.url}>Visit the site</a> (branch <code>{site.branch}</code>)</li>
              <li><Link href={`/scan?url=${encodeURIComponent(site.url)}`}>Scan it again now</Link></li>
            </ul>
          </section>
        ))}
      </div>

      <h2 className="mt-12 text-2xl font-semibold">By success criterion</h2>
      <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-card">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Automated failures per WCAG 2.2 success criterion, before and after the fixes</caption>
          <thead className="border-b border-line bg-paper"><tr><th scope="col" className="px-3 py-2">Success criterion</th><th scope="col" className="px-3 py-2">As built</th><th scope="col" className="px-3 py-2">After</th><th scope="col" className="px-3 py-2">What changed in the code</th></tr></thead>
          <tbody>
            {ids.map((id) => {
              const c = CRITERIA.find((x) => x.id === id)!
              return (
                <tr key={id} className="border-b border-line last:border-0">
                  <th scope="row" className="px-3 py-2 font-medium">{id} {c.name} <span className="font-normal text-ink-2">({c.level})</span></th>
                  <td className="px-3 py-2 font-semibold text-fail">{count(b, id)}</td>
                  <td className={`px-3 py-2 font-semibold ${count(a, id) ? "text-fail" : "text-pass"}`}>{count(a, id)}</td>
                  <td className="px-3 py-2 text-ink-2">{FIXES.find(([x]) => x === id)?.[1] ?? ""}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <h2 className="mt-12 text-2xl font-semibold">By page</h2>
      <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-card">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Automated WCAG failures per page, before and after</caption>
          <thead className="border-b border-line bg-paper"><tr><th scope="col" className="px-3 py-2">Page</th><th scope="col" className="px-3 py-2">As built</th><th scope="col" className="px-3 py-2">After</th></tr></thead>
          <tbody>{pages.map((p) => <tr key={p.path} className="border-b border-line last:border-0"><th scope="row" className="px-3 py-2 font-medium">{p.path}</th><td className="px-3 py-2 text-fail">{p.before ?? "–"}</td><td className="px-3 py-2 text-pass">{p.after ?? "–"}</td></tr>)}</tbody>
        </table>
      </div>

      <h2 className="mt-12 text-2xl font-semibold">Fixes the scanner can&apos;t see</h2>
      <p className="mt-2 max-w-3xl text-ink-2">Some fixes on the <code>fixed</code> branch don&apos;t change the automated count, because axe-core doesn&apos;t test them. A person has to check them:</p>
      <ul className="mt-3 max-w-3xl list-disc space-y-1 pl-5">
        {FIXES.filter(([id]) => !ids.includes(id)).map(([id, t]) => <li key={id}><strong>{id} {CRITERIA.find((c) => c.id === id)?.name}:</strong> {t}</li>)}
      </ul>
      <p className="mt-6 max-w-3xl rounded-md border-l-4 border-brass bg-card px-4 py-3 prose-a">Zero automated failures on <code>fixed</code> means these {a.pagesTested} pages passed every automated WCAG 2.2 A and AA test on {a.date}. It doesn&apos;t mean the site meets WCAG 2.2 AA: that also needs the <Link href="/manual-checks">manual checks</Link>. Every problem and its fix are listed in the <a href={`${SAMPLE.repo}#what-was-wrong-on-main-and-the-fix-on-fixed`}>sample site&apos;s README</a>.</p>
    </div>
  )
}
