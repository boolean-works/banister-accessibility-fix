export type Impact = "critical" | "serious" | "moderate" | "minor"

export interface NodeResult { target: string; html: string; summary: string }
export interface RuleResult { id: string; impact: Impact | null; help: string; helpUrl: string; tags: string[]; nodes: NodeResult[] }
export interface PageResult { url: string; title: string; status: number | null; error?: string; ms: number; violations: RuleResult[]; incomplete: RuleResult[] }

export interface Report {
  id: string
  site: string
  startedAt: string
  ms: number
  engine: { axe: string; browser: string; runner: string }
  standard: "WCAG 2.2 AA"
  sitemap: { found: boolean; url: string | null; listed: number }
  pages: PageResult[]
  /** Pages picked but not scanned because the time budget ran out. */
  skipped?: string[]
  /** Set for the committed sample reports. */
  label?: string
}
