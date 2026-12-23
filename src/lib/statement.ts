import type { Report } from "./types"
import { summarise } from "./report"

/**
 * An accessibility statement in the structure the W3C WAI recommends
 * (https://www.w3.org/WAI/planning/statements/), filled from a scan.
 * It never says "compliant": conformance is "partially conformant" unless the
 * owner confirms manual checks found nothing, and even then it names the pages and date.
 */
export interface StatementInput {
  org: string
  website: string
  email: string
  phone?: string
  responseDays: number
  manualDone: boolean
  knownLimits?: string
}

export function statement(report: Report, input: StatementInput): string {
  const s = summarise(report)
  const pages = report.pages.filter((p) => !p.error).map((p) => p.url)
  const full = s.passesAutomated && input.manualDone
  const lines: string[] = []
  lines.push(`# Accessibility statement for ${input.org}`, "")
  lines.push(`${input.org} wants everyone to be able to use ${input.website}, including people who use screen readers, keyboards, voice control, magnification or other assistive technology.`, "")
  lines.push("## Conformance status", "")
  lines.push("The Web Content Accessibility Guidelines (WCAG) 2.2 define requirements for designers and developers to improve accessibility for people with disabilities.", "")
  lines.push(full
    ? `Based on the testing described below, the pages listed meet WCAG 2.2 level AA on the pages tested, on ${s.date}. Content added or changed after that date has not been tested.`
    : `Based on the testing described below, the pages listed are **partially conformant** with WCAG 2.2 level AA: some parts of the content do not yet meet the standard${s.passesAutomated ? ", or have not yet been checked by hand" : ""}.`, "")
  lines.push("## How we tested", "")
  lines.push(`- Automated testing with axe-core ${report.engine.axe} in ${report.engine.browser}, on ${s.date}.`)
  lines.push(`- Pages tested (${pages.length}):`)
  for (const p of pages) lines.push(`  - ${p}`)
  lines.push(input.manualDone ? "- Manual checks: keyboard-only use, visible focus, screen reader names, alt text quality, colour use, zoom and reflow, form errors, moving content." : "- Manual checks: not yet completed. Automated testing finds only part of accessibility issues, so this statement will be updated when they are done.", "")
  lines.push("## Known issues", "")
  if (!s.failingCriteria.length) lines.push("The automated tests found no WCAG 2.2 AA failures on the pages listed.")
  for (const g of s.failingCriteria) {
    lines.push(`- **${g.sc.id} ${g.sc.name} (level ${g.sc.level})**: ${g.count} ${g.count === 1 ? "instance" : "instances"}.`)
    for (const r of g.rules) lines.push(`  - ${r.plain} We are fixing this in the site's code.`)
  }
  if (input.knownLimits) lines.push("", input.knownLimits)
  lines.push("", "## Feedback and contact", "")
  lines.push(`If you find a barrier on ${input.website}, or need information in a different format, contact us:`, "")
  lines.push(`- Email: ${input.email}`)
  if (input.phone) lines.push(`- Phone: ${input.phone}`)
  lines.push("", `We aim to respond within ${input.responseDays} business days.`, "")
  lines.push("## About this statement", "")
  lines.push(`This statement was prepared on ${s.date} from the testing above. We will review it whenever the site changes significantly.`)
  return lines.join("\n")
}
