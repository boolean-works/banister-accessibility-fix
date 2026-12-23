/**
 * Scans the two live sample sites and writes src/content/reports/{before,after}.json.
 *   pnpm tsx scripts/sample-reports.ts                 # scan in this process (Playwright Chromium)
 *   pnpm tsx scripts/sample-reports.ts --via=<origin>  # ask a deployed Banister to scan (records @sparticuz/chromium)
 */
import { writeFileSync } from "node:fs"
import { scanSite } from "../src/lib/scan"
import type { Report } from "../src/lib/types"

const SITES = [
  { file: "before", label: "Sample site as built (main branch)", url: "https://banister-sample-restaurant-site.vercel.app" },
  { file: "after", label: "Sample site after code fixes (fixed branch)", url: "https://banister-sample-restaurant-site-fix.vercel.app" },
]
const via = process.argv.find((a) => a.startsWith("--via="))?.slice(6)

async function viaApi(origin: string, url: string): Promise<Report> {
  const res = await fetch(`${origin}/api/scan`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url }) })
  if (!res.ok || !res.body) throw new Error(`${res.status} ${await res.text()}`)
  let buf = ""
  let report: Report | null = null
  for await (const chunk of res.body as unknown as AsyncIterable<Uint8Array>) {
    buf += Buffer.from(chunk).toString()
    let i
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1)
      if (line.type === "report") report = line.report
      else if (line.type === "error") throw new Error(line.message)
      else if (line.type === "status") console.log("  ", line.message)
      else if (line.type === "page" && line.result) console.log("  ", line.url, line.result.error ?? `${line.result.violations} rules failing`)
    }
  }
  if (!report) throw new Error("No report in the stream")
  return report
}

for (const s of SITES) {
  console.log(s.file, s.url, via ? `via ${via}` : "in-process")
  const report = via ? await viaApi(via, s.url) : await scanSite(s.url, { maxPages: 5 })
  report.label = s.label
  writeFileSync(`src/content/reports/${s.file}.json`, JSON.stringify(report, null, 1) + "\n")
  console.log("  ", report.pages.length, "pages,", report.ms, "ms,", report.engine.browser)
}
