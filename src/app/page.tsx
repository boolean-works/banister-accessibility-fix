import Link from "next/link"
import { ScanForm } from "@/components/scan-form"
import { SAMPLE } from "@/content/samples"
import { CHECKED, source } from "@/content/sources"
import { summarise } from "@/lib/report"

function Cite({ id, n }: { id: string; n: number }) {
  return <sup><a href={`/method#src-${id}`} className="u px-0.5" aria-label={`Source ${n}: ${source(id).publisher}`}>[{n}]</a></sup>
}

export default function Home() {
  const b = summarise(SAMPLE.before.report)
  const a = summarise(SAMPLE.after.report)
  return (
    <div>
      <section className="border-b border-line bg-card">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 md:grid-cols-[1.15fr_1fr] md:py-14">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-rail">Website accessibility audit and fix</p>
            <h1 className="mt-2 text-[2rem] font-semibold leading-tight sm:text-5xl">Find what blocks disabled visitors on your site. Fix it in the code.</h1>
            <p className="mt-4 inline-flex flex-wrap items-center gap-x-2 rounded-md border border-line bg-paper px-3 py-2 md:hidden">
              <span className="text-sm text-ink-2">Sample site:</span>
              <span><strong className="text-fail">{b.wcagIssues}</strong> automated failures → <strong className="text-pass">{a.wcagIssues}</strong> after code fixes</span>
            </p>
            <p className="mt-4 text-lg text-ink-2">
              Banister scans your pages in a real browser and groups every failure by WCAG 2.2 success criterion, with the code change that fixes it. The goal is a site that meets WCAG 2.2 AA on the pages tested, which lowers the risk of an ADA lawsuit in the US and of European Accessibility Act fines in the EU.
            </p>
            <div className="mt-6"><ScanForm /></div>
          </div>
          <aside aria-labelledby="proof" className="self-start rounded-xl border border-line bg-paper p-5">
            <h2 id="proof" className="text-lg font-semibold">Sample: a Chicago restaurant group site</h2>
            <p className="mt-1 text-sm text-ink-2">{SAMPLE.group} is fictional. Its site was built with common template problems, then fixed in code. Both versions are live and were scanned with Banister.</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-fail/30 bg-card p-3">
                <p className="text-sm text-ink-2">As built</p>
                <p className="font-display text-4xl font-semibold text-fail">{b.wcagIssues}</p>
                <p className="text-sm">failures, {b.failingCriteria.length} criteria</p>
              </div>
              <div className="rounded-lg border border-pass/40 bg-pass-bg p-3">
                <p className="text-sm text-ink-2">After code fixes</p>
                <p className="font-display text-4xl font-semibold text-pass">{a.wcagIssues}</p>
                <p className="text-sm">automated failures</p>
              </div>
            </div>
            <p className="mt-3 text-sm text-ink-2">Automated WCAG 2.2 AA failures on the same {b.pagesTested} pages, scanned {a.date} (UTC). Manual checks still apply.</p>
            <Link href="/compare" className="mt-4 inline-flex min-h-11 items-center rounded-md bg-ink px-4 font-medium text-white">See before and after</Link>
          </aside>
        </div>
      </section>

      <section aria-labelledby="risk" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <h2 id="risk" className="text-2xl font-semibold sm:text-3xl">Why small business sites get this done now</h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          <li className="rounded-xl border border-line bg-card p-5">
            <p className="font-display text-3xl font-semibold">5,114</p>
            <p className="mt-1">ADA lawsuits over websites and apps in 2025, in federal and New York and California state courts. 21% were against food service businesses.<Cite id="usablenet" n={1} /></p>
          </li>
          <li className="rounded-xl border border-line bg-card p-5">
            <p className="font-display text-3xl font-semibold">585</p>
            <p className="mt-1">federal website accessibility suits filed in Illinois in 2025, third of any state, out of 3,117 nationwide.<Cite id="seyfarth" n={2} /></p>
          </li>
          <li className="rounded-xl border border-line bg-card p-5">
            <p className="font-display text-3xl font-semibold">28 June 2025</p>
            <p className="mt-1">The European Accessibility Act has applied to online shops and booking sites selling to EU consumers since this date. Germany&apos;s fines go up to €100,000. Service businesses with fewer than 10 staff and up to €2 million turnover are exempt.<Cite id="eaa" n={3} /><Cite id="bfsg" n={4} /></p>
          </li>
        </ul>
        <p className="mt-4 text-sm text-ink-2 prose-a">Figures checked {CHECKED}. <Link href="/method#sources">All sources</Link>. This isn&apos;t legal advice.</p>
      </section>

      <section aria-labelledby="how" className="border-y border-line bg-card">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <h2 id="how" className="text-2xl font-semibold sm:text-3xl">What you get</h2>
          <ol className="mt-6 grid gap-6 md:grid-cols-4">
            {[
              ["Scan", "Up to 5 pages from your sitemap, tested with axe-core in headless Chromium: the open-source testing engine from Deque."],
              ["Report by criterion", "Failures grouped under the WCAG 2.2 success criterion they break, with a plain-English explanation, the failing element and its HTML."],
              ["The fix", "The code change for each problem, with an example. Fix the template once and every page that uses it is fixed."],
              ["Manual checks and statement", "The checks a tool can't do (keyboard, screen reader, captions, colour), and an accessibility statement filled from the scan."],
            ].map(([t, d], i) => (
              <li key={t}>
                <p className="flex h-9 w-9 items-center justify-center rounded-full bg-ink font-display font-semibold text-white" aria-hidden="true">{i + 1}</p>
                <h3 className="mt-3 text-lg font-semibold">{t}</h3>
                <p className="mt-1 text-ink-2">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="overlay" className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-2">
        <div>
          <h2 id="overlay" className="text-2xl font-semibold sm:text-3xl">Why not an overlay widget?</h2>
          <p className="mt-3 text-ink-2">Overlays are scripts that add a toolbar and try to repair a page after it loads. The page&apos;s code stays the same, so screen readers, scanners and anyone checking the site still meet the original problems.</p>
          <p className="mt-3 text-ink-2">In January 2025 the US Federal Trade Commission took action against accessiBe, alleging its overlay &quot;did not make all user websites WCAG-compliant&quot;. The company agreed to pay $1 million.<Cite id="ftc" n={5} /> Over a thousand accessibility practitioners and disabled users have signed a public call to remove overlays and fix sites at the source.<Cite id="overlay" n={6} /></p>
          <p className="mt-3 prose-a"><Link href="/method#overlays">More on overlays</Link></p>
        </div>
        <div className="rounded-xl border border-line bg-card p-5">
          <h2 className="text-xl font-semibold">What Banister will and won&apos;t say</h2>
          <ul className="mt-3 space-y-2">
            <li><strong className="text-pass">Says:</strong> &quot;No automated WCAG 2.2 AA failures on the 5 pages tested, on {a.date}.&quot;</li>
            <li><strong className="text-pass">Says:</strong> &quot;Meets WCAG 2.2 AA on the pages tested, on (date)&quot;, but only once the manual checks are done too.</li>
            <li><strong className="text-fail">Never says:</strong> that a site is guaranteed, lawsuit-proof or certified compliant with the ADA. No tool can promise that.</li>
          </ul>
          <p className="mt-4 text-sm text-ink-2 prose-a">Automated tools find only part of the issues: in published studies one tool found 41% to 57% of them.<Cite id="gds" n={7} /><Cite id="deque" n={8} /> <Link href="/manual-checks">The manual checks</Link> cover the rest.</p>
        </div>
      </section>
    </div>
  )
}
