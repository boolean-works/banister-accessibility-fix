"use client"
import Link from "next/link"
import { useMemo, useState } from "react"
import {
  Button as RButton, Cell, Column, Disclosure, DisclosureGroup, DisclosurePanel, Heading, Row, Tab, Table, TableBody, TableHeader,
  TabList, TabPanel, Tabs, ToggleButton, ToggleButtonGroup, type Key,
} from "react-aria-components"
import { IMPACTS, pathOf, summarise, verdict, type RuleGroup } from "@/lib/report"
import type { Impact, Report } from "@/lib/types"
import { Button, ImpactBadge, LevelBadge } from "./ui"

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

function Occurrences({ rule }: { rule: RuleGroup }) {
  const [all, setAll] = useState(false)
  const shown = all ? rule.occurrences : rule.occurrences.slice(0, 3)
  return (
    <div className="mt-3">
      <ul className="space-y-3">
        {shown.map((o, i) => (
          <li key={i} className="rounded-md border border-line bg-paper p-3 text-sm">
            <p className="flex flex-wrap gap-x-3 gap-y-1"><span className="font-semibold">{pathOf(o.page)}</span><code className="break-all text-ink-2">{o.target}</code></p>
            <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-all rounded bg-ink p-2 text-[0.8rem] text-[#f1ead9]"><code>{o.html}</code></pre>
            {o.summary && <p className="mt-2 whitespace-pre-line text-ink-2">{o.summary}</p>}
          </li>
        ))}
      </ul>
      {rule.occurrences.length > 3 && (
        <Button variant="quiet" className="mt-2 px-0" onPress={() => setAll((a) => !a)}>
          {all ? "Show fewer" : `Show all ${rule.occurrences.length} failing elements`}
        </Button>
      )}
    </div>
  )
}

function RuleBlock({ rule, level = 4 }: { rule: RuleGroup; level?: 2 | 3 | 4 }) {
  const H = (`h${level}`) as "h2" | "h3" | "h4"
  return (
    <div className="border-t border-line pt-4 first:border-0 first:pt-0">
      <H className="flex flex-wrap items-center gap-2 text-base font-semibold">
        <span>{rule.help}</span> <ImpactBadge impact={rule.impact} />
      </H>
      <p className="mt-1 text-sm text-ink-2"><code>{rule.id}</code> · {plural(rule.occurrences.length, "element")} on {plural(rule.pages.length, "page")}</p>
      <p className="mt-2">{rule.plain}</p>
      <p className="mt-2"><strong>Fix in the code:</strong> {rule.fix}</p>
      {rule.example && <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words rounded-md border border-pass/30 bg-pass-bg p-3 text-sm text-[#123f29]"><code>{rule.example}</code></pre>}
      <Occurrences rule={rule} />
      <p className="mt-2 text-sm prose-a"><a href={rule.helpUrl} target="_blank" rel="noreferrer">How axe-core tests this ({rule.id})<span className="sr-only"> (opens in a new tab)</span></a></p>
    </div>
  )
}

export function ReportView({ report, h1 = false, onNew }: { report: Report; h1?: boolean; onNew?: () => void }) {
  const s = useMemo(() => summarise(report), [report])
  const [impact, setImpact] = useState<Impact | "all">("all")
  const H = h1 ? "h1" : "h2"
  // Headings inside the tabs sit one level below the verdict.
  const lvl = (h1 ? 2 : 3) as 2 | 3
  const Sub = (`h${lvl}`) as "h2" | "h3"
  const criteria = impact === "all" ? s.failingCriteria : s.failingCriteria.map((g) => ({ ...g, rules: g.rules.filter((r) => r.impact === impact) })).filter((g) => g.rules.length)
  const perPage = report.pages.map((p) => {
    const wcag = p.violations.filter((v) => v.tags.some((t) => /^wcag\d/.test(t)))
    return { ...p, wcagRules: wcag.length, wcagCount: wcag.reduce((n, v) => n + v.nodes.length, 0) }
  })
  const download = () => {
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }))
    a.download = `banister-${new URL(report.site).hostname}-${report.startedAt.slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }
  return (
    <div>
      <section aria-labelledby="verdict" className={`rounded-xl border p-5 sm:p-7 ${s.passesAutomated ? "border-pass/40 bg-pass-bg" : "border-fail/30 bg-card"}`}>
        {report.label && <p className="text-sm font-semibold uppercase tracking-wide text-rail">{report.label}</p>}
        <H id="verdict" tabIndex={-1} className={`${h1 ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"} mt-1 font-semibold`}>{verdict(s)}</H>
        <p className="mt-3 text-sm text-ink-2 prose-a">
          <a href={report.site} target="_blank" rel="noreferrer">{report.site.replace(/^https?:\/\//, "")}</a> · scanned {s.date} (UTC) in {(report.ms / 1000).toFixed(1)} s · axe-core {report.engine.axe} in {report.engine.browser} · {report.sitemap.found ? `sitemap listed ${report.sitemap.listed} URLs` : "no sitemap found, so pages were taken from links on the start page"}
        </p>
        <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["WCAG 2.2 AA failures", s.wcagIssues, s.wcagIssues ? "text-fail" : "text-pass"],
            ["Success criteria failing", s.failingCriteria.length, s.failingCriteria.length ? "text-fail" : "text-pass"],
            ["Pages tested", s.pagesTested, "text-ink"],
            ["Checks for a human", s.needsReview.length, "text-warn"],
          ].map(([label, n, cls]) => (
            <div key={label as string} className="rounded-lg border border-line bg-card p-3">
              <dt className="text-sm text-ink-2">{label}</dt>
              <dd className={`font-display text-3xl font-semibold ${cls}`}>{n}</dd>
            </div>
          ))}
        </dl>
        {s.wcagIssues > 0 && (
          <p className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-ink-2">By impact:</span>
            {IMPACTS.filter((i) => s.byImpact[i]).map((i) => <span key={i} className="inline-flex items-center gap-1"><ImpactBadge impact={i} /> {s.byImpact[i]}</span>)}
          </p>
        )}
        {s.pagesFailed > 0 && <p className="mt-3 text-sm text-fail">{plural(s.pagesFailed, "page")} could not be loaded and {s.pagesFailed === 1 ? "was" : "were"} not tested. See the Pages tab.</p>}
        {report.skipped?.length ? <p className="mt-3 text-sm text-warn">{plural(report.skipped.length, "page")} not scanned because the scan hit its time limit: {report.skipped.map(pathOf).join(", ")}.</p> : null}
        <p className="mt-4 rounded-md border-l-4 border-brass bg-paper px-3 py-2 text-sm prose-a">
          Automated testing finds only part of the issues: in published studies one tool found 41% (UK GDS) to 57% (Deque) of them (<Link href="/method#coverage">sources</Link>). Do the <Link href="/manual-checks">manual checks</Link> before saying a site meets WCAG 2.2 AA.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href={`/statement?source=${report.label?.includes("after") ? "after" : report.label ? "before" : "scan"}`} className="inline-flex min-h-11 items-center rounded-md bg-ink px-4 font-medium text-white">Write the accessibility statement</Link>
          <Button variant="secondary" onPress={download}>Download report (JSON)</Button>
          {onNew && <Button variant="secondary" onPress={onNew}>Scan another site</Button>}
        </div>
      </section>

      <Tabs className="mt-8">
        <TabList aria-label="Report sections" className="flex gap-1 overflow-x-auto border-b border-line">
          {[["criteria", `WCAG criteria (${s.failingCriteria.length})`], ["pages", `Pages (${report.pages.length})`], ["bp", `Best practice (${s.bestPractice.length})`], ["review", `Check by hand (${s.needsReview.length})`]].map(([id, label]) => (
            <Tab key={id} id={id} className="-mb-px flex min-h-11 cursor-pointer items-center whitespace-nowrap border-b-[3px] border-transparent px-3 font-medium text-ink-2 outline-none data-hovered:text-ink data-selected:border-rail data-selected:text-ink data-focus-visible:outline-3 data-focus-visible:outline-[#1f5fa8]">{label}</Tab>
          ))}
        </TabList>

        <TabPanel id="criteria" className="pt-5 outline-none">
          {s.failingCriteria.length === 0 ? (
            <p className="rounded-lg border border-pass/40 bg-pass-bg p-4">No WCAG 2.2 A or AA success criterion failed an automated test on these pages. That covers part of WCAG. The rest needs the manual checks.</p>
          ) : (
            <>
              <ToggleButtonGroup aria-label="Filter by impact" selectionMode="single" disallowEmptySelection selectedKeys={[impact]} onSelectionChange={(k: Set<Key>) => setImpact([...k][0] as Impact | "all")} className="flex flex-wrap gap-2">
                {(["all", ...IMPACTS.filter((i) => s.byImpact[i])] as const).map((i) => (
                  <ToggleButton key={i} id={i} className="min-h-11 cursor-pointer rounded-full border border-ink/25 bg-card px-4 text-sm capitalize outline-none data-selected:border-ink data-selected:bg-ink data-selected:text-white">{i === "all" ? `All (${s.wcagIssues})` : `${i} (${s.byImpact[i]})`}</ToggleButton>
                ))}
              </ToggleButtonGroup>
              <DisclosureGroup allowsMultipleExpanded className="mt-4 space-y-3">
                {criteria.map((g) => (
                  <Disclosure key={g.sc.id} id={g.sc.id} className="rounded-lg border border-line bg-card">
                    <Heading level={lvl} className="m-0">
                      <RButton slot="trigger" className="group flex min-h-11 w-full cursor-pointer items-start justify-between gap-3 rounded-lg px-4 py-3 text-left outline-none data-hovered:bg-paper data-focus-visible:outline-3 data-focus-visible:outline-[#1f5fa8]">
                        <span className="flex flex-col gap-1">
                          <span className="font-display text-lg font-semibold">{g.sc.id} {g.sc.name}</span>
                          <span className="flex flex-wrap items-center gap-2 text-sm font-normal text-ink-2"><LevelBadge level={g.sc.level} new22={g.sc.new22} /> <ImpactBadge impact={g.worst} /> {plural(g.rules.reduce((n, r) => n + r.occurrences.length, 0), "failing element")}</span>
                        </span>
                        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" className="mt-1 shrink-0 transition-transform group-aria-expanded:rotate-180"><path d="M5 7.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
                      </RButton>
                    </Heading>
                    <DisclosurePanel className="px-4 pb-4">
                      <p className="rounded-md bg-paper px-3 py-2 text-sm"><strong>What this criterion asks:</strong> {g.sc.plain}</p>
                      <div className="mt-4 space-y-4">{g.rules.map((r) => <RuleBlock key={r.id} rule={r} level={(lvl + 1) as 3 | 4} />)}</div>
                    </DisclosurePanel>
                  </Disclosure>
                ))}
              </DisclosureGroup>
            </>
          )}
        </TabPanel>

        <TabPanel id="pages" className="pt-5 outline-none">
          <div className="overflow-x-auto rounded-lg border border-line bg-card">
            <Table aria-label="Pages tested" className="w-full text-left text-sm">
              <TableHeader className="border-b border-line bg-paper">
                <Column isRowHeader className="px-3 py-2 font-semibold">Page</Column>
                <Column className="px-3 py-2 font-semibold">WCAG failures</Column>
                <Column className="px-3 py-2 font-semibold">Rules failing</Column>
                <Column className="px-3 py-2 font-semibold">Status</Column>
              </TableHeader>
              <TableBody>
                {perPage.map((p) => (
                  <Row key={p.url} id={p.url} className="border-b border-line last:border-0">
                    <Cell className="px-3 py-2"><span className="font-medium">{pathOf(p.url)}</span>{p.title && <span className="block text-ink-2">{p.title}</span>}</Cell>
                    <Cell className={`px-3 py-2 font-semibold ${p.error ? "" : p.wcagCount ? "text-fail" : "text-pass"}`}>{p.error ? "–" : p.wcagCount}</Cell>
                    <Cell className="px-3 py-2">{p.error ? "–" : p.wcagRules}</Cell>
                    <Cell className="px-3 py-2">{p.error ? <span className="text-fail">Not tested: {p.error}</span> : `HTTP ${p.status ?? "?"} · ${(p.ms / 1000).toFixed(1)} s`}</Cell>
                  </Row>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabPanel>

        <TabPanel id="bp" className="pt-5 outline-none">
          <p className="text-ink-2">These rules aren&apos;t tied to a WCAG success criterion, so they don&apos;t count as failures above. They often make a site harder to use with a screen reader, and fixing them is cheap.</p>
          {s.bestPractice.length === 0 ? <p className="mt-4">Nothing found.</p> : <div className="mt-4 space-y-4 rounded-lg border border-line bg-card p-4">{s.bestPractice.map((r) => <RuleBlock key={r.id} rule={r} level={lvl} />)}</div>}
        </TabPanel>

        <TabPanel id="review" className="pt-5 outline-none">
          <p className="text-ink-2">axe-core couldn&apos;t decide these automatically, for example text over an image, or content inside a frame from another site. A person has to look at each one.</p>
          {s.needsReview.length === 0 ? <p className="mt-4">Nothing flagged.</p> : (
            <ul className="mt-4 space-y-3">
              {s.needsReview.map((r) => (
                <li key={r.id} className="rounded-lg border border-line bg-card p-4">
                  <Sub className="text-base font-semibold">{r.help}{r.sc && <span className="font-normal text-ink-2"> · WCAG {r.sc.id} {r.sc.name}</span>}</Sub>
                  <p className="mt-1 text-sm text-ink-2"><code>{r.id}</code> · {plural(r.occurrences.length, "element")} on {plural(r.pages.length, "page")}</p>
                  <p className="mt-2">{r.plain}</p>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 prose-a">Then work through the <Link href="/manual-checks">manual checks</Link>: keyboard order, screen reader names, captions and colour used alone.</p>
        </TabPanel>
      </Tabs>
    </div>
  )
}
