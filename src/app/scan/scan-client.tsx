"use client"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { Label, ProgressBar } from "react-aria-components"
import { ReportView } from "@/components/report-view"
import { ScanForm } from "@/components/scan-form"
import { pathOf } from "@/lib/report"
import type { Report } from "@/lib/types"

type PageLine = { url: string; done: boolean; error?: string; violations?: number }

export function ScanClient() {
  const params = useSearchParams()
  const router = useRouter()
  const url = params.get("url") ?? ""
  const [status, setStatus] = useState("")
  const [pages, setPages] = useState<PageLine[]>([])
  const [total, setTotal] = useState(0)
  const [report, setReport] = useState<Report | null>(null)
  const [error, setError] = useState("")
  const started = useRef("")
  const heading = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!url || started.current === url) return
    started.current = url
    setReport(null); setError(""); setPages([]); setTotal(0); setStatus("Starting the scan")
    const ctl = new AbortController()
    ;(async () => {
      try {
        const res = await fetch("/api/scan", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url }), signal: ctl.signal })
        if (!res.ok || !res.body) { setError((await res.json().catch(() => ({}))).error ?? `The scan failed (HTTP ${res.status}).`); return }
        const reader = res.body.getReader()
        const dec = new TextDecoder()
        let buf = ""
        let finished = false
        for (;;) {
          const { value, done } = await reader.read()
          if (done) break
          buf += dec.decode(value, { stream: true })
          let i
          while ((i = buf.indexOf("\n")) >= 0) {
            const line = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1)
            if (line.type === "status") setStatus(line.message)
            if (line.type === "page") {
              setTotal(line.total)
              if (!line.result) { setStatus(`Testing ${pathOf(line.url)}`); setPages((p) => [...p, { url: line.url, done: false }]) }
              else setPages((p) => p.map((x) => x.url === line.url ? { ...x, done: true, error: line.result.error, violations: line.result.violations } : x))
            }
            if (line.type === "report") {
              finished = true
              setReport(line.report)
              try { sessionStorage.setItem("banister:last", JSON.stringify(line.report)) } catch { /* storage full or blocked */ }
              requestAnimationFrame(() => heading.current?.querySelector<HTMLElement>("#verdict")?.focus())
            }
            if (line.type === "error") { finished = true; setError(line.message) }
          }
        }
        if (!finished) setError("The scan stopped before it finished, most likely because it hit the server time limit. Try again in a minute.")
      } catch (e) {
        if (!ctl.signal.aborted) setError(e instanceof Error ? e.message : "The scan failed.")
      }
    })()
    return () => { ctl.abort(); started.current = "" }
  }, [url])

  if (!url) return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-semibold sm:text-4xl">Scan a website</h1>
      <p className="mt-3 text-lg text-ink-2">Banister tests the address you give and up to 4 more pages from its sitemap against WCAG 2.2 A and AA, and shows every failure with its fix.</p>
      <div className="mt-6"><ScanForm /></div>
    </div>
  )
  if (report) return <div ref={heading}><ReportView report={report} h1 onNew={() => router.push("/scan")} /></div>

  const done = pages.filter((p) => p.done).length
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-semibold sm:text-3xl">Scanning <span className="break-all">{url.replace(/^https?:\/\//, "")}</span></h1>
      {error ? (
        <div role="alert" className="mt-5 rounded-lg border border-fail/40 bg-fail-bg p-4">
          <p className="font-semibold text-fail">The scan didn&apos;t finish</p>
          <p className="mt-1">{error}</p>
          <div className="mt-4"><ScanForm defaultUrl={url} compact /></div>
        </div>
      ) : (
        <>
          <ProgressBar value={done} maxValue={Math.max(total, 1)} isIndeterminate={!total} className="mt-6 flex flex-col gap-2">
            {({ percentage }) => (
              <>
                <div className="flex justify-between text-sm"><Label>{status}</Label><span>{total ? `${done} of ${total} pages` : ""}</span></div>
                <div className="h-3 overflow-hidden rounded-full bg-line">
                  <div className={`h-full rounded-full bg-rail ${total ? "" : "w-1/3 animate-pulse"}`} style={total ? { width: `${percentage}%` } : undefined} />
                </div>
              </>
            )}
          </ProgressBar>
          <ul className="mt-5 space-y-2 text-sm" aria-label="Pages">
            {pages.map((p) => (
              <li key={p.url} className="flex justify-between gap-3 rounded-md border border-line bg-card px-3 py-2">
                <span className="break-all">{pathOf(p.url)}</span>
                <span className={p.error ? "text-fail" : "text-ink-2"}>{!p.done ? "testing…" : p.error ? "couldn't load" : `${p.violations} ${p.violations === 1 ? "rule" : "rules"} failing`}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-ink-2">The first scan after a quiet spell takes longer while the browser starts.</p>
        </>
      )}
    </div>
  )
}
