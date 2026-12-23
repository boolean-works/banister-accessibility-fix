import { RULE_TEXT } from "./rules"
import type { Impact, Report, RuleResult } from "./types"
import { CRITERIA, criterion, scFromTag, type Criterion } from "./wcag"

export const IMPACTS: Impact[] = ["critical", "serious", "moderate", "minor"]
const rank = (i: Impact | null) => (i ? IMPACTS.indexOf(i) : 4)

export interface Occurrence { page: string; target: string; html: string; summary: string }
export interface RuleGroup { id: string; impact: Impact | null; help: string; helpUrl: string; plain: string; fix: string; example?: string; occurrences: Occurrence[]; pages: string[] }
export interface ScGroup { sc: Criterion; rules: RuleGroup[]; count: number; worst: Impact | null }

/** The success criterion a rule counts against: the first A/AA criterion in its tags. */
export function scOf(rule: Pick<RuleResult, "tags">): Criterion | null {
  const ids = rule.tags.map(scFromTag).filter((x): x is string => !!x)
  const known = ids.map(criterion).filter((c): c is Criterion => !!c)
  if (known.length) return known.sort((a, b) => CRITERIA.indexOf(a) - CRITERIA.indexOf(b))[0]
  // AAA-only tags (e.g. 2.1.3 on scrollable-region-focusable) count against the A criterion they extend.
  if (ids.some((i) => i.startsWith("2.1."))) return criterion("2.1.1") ?? null
  return null
}

function text(r: RuleResult) {
  const t = RULE_TEXT[r.id]
  return t ?? { plain: r.help.replace(/\.$/, "") + ".", fix: "See the failure details below and the linked rule documentation." }
}

function collect(report: Report, kind: "violations" | "incomplete") {
  const byRule = new Map<string, RuleGroup & { tags: string[] }>()
  for (const p of report.pages) for (const r of p[kind]) {
    const t = text(r)
    const g = byRule.get(r.id) ?? { id: r.id, impact: r.impact, help: r.help, helpUrl: r.helpUrl, plain: t.plain, fix: t.fix, example: t.example, occurrences: [], pages: [], tags: r.tags }
    if (rank(r.impact) < rank(g.impact)) g.impact = r.impact
    for (const n of r.nodes) g.occurrences.push({ page: p.url, ...n })
    if (!g.pages.includes(p.url)) g.pages.push(p.url)
    byRule.set(r.id, g)
  }
  return [...byRule.values()]
}

export interface Summary {
  pagesTested: number
  pagesFailed: number
  wcagIssues: number
  wcagRules: number
  failingCriteria: ScGroup[]
  bestPractice: RuleGroup[]
  needsReview: (RuleGroup & { sc: Criterion | null })[]
  byImpact: Record<Impact, number>
  passesAutomated: boolean
  date: string
}

export function summarise(report: Report): Summary {
  const rules = collect(report, "violations")
  const groups = new Map<string, ScGroup>()
  const bestPractice: RuleGroup[] = []
  const byImpact: Record<Impact, number> = { critical: 0, serious: 0, moderate: 0, minor: 0 }
  let wcagIssues = 0
  for (const r of rules) {
    const sc = scOf(r)
    if (!sc) { bestPractice.push(r); continue }
    const g = groups.get(sc.id) ?? { sc, rules: [], count: 0, worst: null }
    g.rules.push(r)
    g.count += r.occurrences.length
    if (rank(r.impact) < rank(g.worst)) g.worst = r.impact
    groups.set(sc.id, g)
    wcagIssues += r.occurrences.length
    if (r.impact) byImpact[r.impact] += r.occurrences.length
  }
  const failingCriteria = [...groups.values()].sort((a, b) => rank(a.worst) - rank(b.worst) || CRITERIA.indexOf(a.sc) - CRITERIA.indexOf(b.sc))
  for (const g of failingCriteria) g.rules.sort((a, b) => rank(a.impact) - rank(b.impact))
  const needsReview = collect(report, "incomplete").map((r) => ({ ...r, sc: scOf(r) }))
  const pagesFailed = report.pages.filter((p) => p.error).length
  return {
    pagesTested: report.pages.length - pagesFailed, pagesFailed, wcagIssues, wcagRules: failingCriteria.reduce((n, g) => n + g.rules.length, 0),
    failingCriteria, bestPractice: bestPractice.sort((a, b) => rank(a.impact) - rank(b.impact)), needsReview, byImpact,
    passesAutomated: wcagIssues === 0 && pagesFailed === 0 && report.pages.length > 0,
    date: new Date(report.startedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }),
  }
}

/** The only verdict wording the product uses. Never "compliant". */
export function verdict(s: Summary): string {
  if (s.passesAutomated) return `No automated WCAG 2.2 AA failures on the ${s.pagesTested} ${s.pagesTested === 1 ? "page" : "pages"} tested, on ${s.date}. Automated testing finds only part of the issues; complete the manual checks before saying the site meets WCAG 2.2 AA.`
  return `${s.wcagIssues} automated WCAG 2.2 AA ${s.wcagIssues === 1 ? "failure" : "failures"} across ${s.failingCriteria.length} success ${s.failingCriteria.length === 1 ? "criterion" : "criteria"} on the ${s.pagesTested} ${s.pagesTested === 1 ? "page" : "pages"} tested, on ${s.date}.`
}

export function pathOf(url: string) { try { const u = new URL(url); return u.pathname === "/" ? "/ (home)" : u.pathname } catch { return url } }
