import assert from "node:assert/strict"
import { test } from "node:test"
import after from "../content/reports/after.json"
import before from "../content/reports/before.json"
import { pathOf, scOf, summarise, verdict } from "./report"
import type { Report, RuleResult } from "./types"

const rule = (id: string, tags: string[], n = 1, impact: RuleResult["impact"] = "serious"): RuleResult => ({
  id, impact, help: id, helpUrl: "https://example.com", tags, nodes: Array.from({ length: n }, (_, i) => ({ target: `#e${i}`, html: "<b>", summary: "" })),
})
const report = (pages: Report["pages"]): Report => ({ id: "r", site: "https://example.com", startedAt: "2026-12-24T10:00:00Z", ms: 1, engine: { axe: "4", browser: "x", runner: "y" }, standard: "WCAG 2.2 AA", sitemap: { found: false, url: null, listed: 0 }, pages })
const page = (violations: RuleResult[], extra: Partial<Report["pages"][number]> = {}) => ({ url: "https://example.com/", title: "", status: 200, ms: 1, violations, incomplete: [], ...extra })

test("scOf picks the A/AA criterion and ignores best-practice", () => {
  assert.equal(scOf({ tags: ["cat.color", "wcag2aa", "wcag143"] })?.id, "1.4.3")
  assert.equal(scOf({ tags: ["wcag2a", "wcag412", "wcag111"] })?.id, "1.1.1")
  assert.equal(scOf({ tags: ["best-practice"] }), null)
  assert.equal(scOf({ tags: ["wcag2a", "wcag213"] })?.id, "2.1.1", "AAA keyboard tag counts against 2.1.1")
})

test("summarise groups by criterion and keeps best practice out of the count", () => {
  const s = summarise(report([page([rule("color-contrast", ["wcag2aa", "wcag143"], 3), rule("image-alt", ["wcag2a", "wcag111"], 2, "critical"), rule("region", ["best-practice"], 4, "moderate")])]))
  assert.equal(s.wcagIssues, 5)
  assert.deepEqual(s.failingCriteria.map((g) => g.sc.id), ["1.1.1", "1.4.3"], "worst impact first")
  assert.equal(s.bestPractice.length, 1)
  assert.equal(s.byImpact.critical, 2)
  assert.equal(s.passesAutomated, false)
  assert.equal(s.date, "December 24, 2026")
})

test("a page that failed to load stops a pass", () => {
  const s = summarise(report([page([]), page([], { url: "https://example.com/x", error: "timeout", status: null })]))
  assert.equal(s.pagesTested, 1)
  assert.equal(s.pagesFailed, 1)
  assert.equal(s.passesAutomated, false)
})

test("verdict wording: dated, scoped to pages tested, never 'compliant'", () => {
  const pass = verdict(summarise(report([page([])])))
  assert.match(pass, /^No automated WCAG 2\.2 AA failures on the 1 page tested, on December 24, 2026\./)
  assert.match(pass, /Automated testing finds only part of the issues/)
  const fail = verdict(summarise(report([page([rule("label", ["wcag2a", "wcag412"], 2)])])))
  assert.match(fail, /^2 automated WCAG 2\.2 AA failures across 1 success criterion on the 1 page tested/)
  for (const v of [pass, fail]) assert.doesNotMatch(v, /compliant|guarantee|lawsuit/i)
})

test("committed sample reports: as built fails, after fixes passes, same pages", () => {
  const b = summarise(before as Report)
  const a = summarise(after as Report)
  assert.ok(b.wcagIssues > 0 && b.failingCriteria.length > 0)
  assert.equal(a.wcagIssues, 0)
  assert.equal(a.passesAutomated, true)
  assert.deepEqual((before as Report).pages.map((p) => pathOf(p.url)), (after as Report).pages.map((p) => pathOf(p.url)))
})
