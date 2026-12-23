import axe from "axe-core"
import type { Browser, BrowserContext } from "playwright-core"
import { checkUrl, hostIsPublic } from "./safe-url"
import type { PageResult, Report, RuleResult } from "./types"
import { WCAG_TAGS } from "./wcag"

export const MAX_PAGES = Number(process.env.BANISTER_MAX_PAGES ?? 5)
const PAGE_TIMEOUT = 12_000
const AXE_TIMEOUT = 12_000
const UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome Safari/537.36 BanisterScanner/1.0 (+https://banister-accessibility-fix.vercel.app)"

export type Progress = { type: "status"; message: string } | { type: "page"; url: string; index: number; total: number; result?: PageResult }

/**
 * On Vercel: @sparticuz/chromium (a Chromium build for serverless, unpacked to /tmp).
 * Locally: the Chromium that Playwright installed. Recorded on every report.
 */
async function launch(): Promise<{ browser: Browser; label: string }> {
  const { chromium: pw } = await import("playwright-core")
  if (process.env.VERCEL || process.env.BANISTER_SPARTICUZ === "1") {
    const sparticuz = (await import("@sparticuz/chromium")).default
    const browser = await pw.launch({ args: sparticuz.args, executablePath: await sparticuz.executablePath(), headless: true })
    return { browser, label: `@sparticuz/chromium ${browser.version()}` }
  }
  const browser = await pw.launch({ headless: true })
  return { browser, label: `Playwright Chromium ${browser.version()}` }
}

function clip(s: string, n = 320) { return s.length > n ? `${s.slice(0, n)}…` : s }

/** URLs listed in the site's sitemap (robots.txt Sitemap: lines first, then /sitemap.xml). Same origin only. */
export async function sitemapUrls(origin: URL): Promise<{ url: string | null; urls: string[] }> {
  const get = async (u: string) => {
    try {
      const r = await fetch(u, { headers: { "user-agent": UA }, redirect: "follow", signal: AbortSignal.timeout(6000) })
      return r.ok ? (await r.text()).slice(0, 2_000_000) : null
    } catch { return null }
  }
  const candidates: string[] = []
  const robots = await get(new URL("/robots.txt", origin).toString())
  if (robots) for (const m of robots.matchAll(/^\s*sitemap:\s*(\S+)/gim)) candidates.push(m[1])
  candidates.push(new URL("/sitemap.xml", origin).toString())
  for (const c of candidates.slice(0, 3)) {
    let cu: URL
    try { cu = new URL(c) } catch { continue }
    if (cu.origin !== origin.origin) continue
    const xml = await get(cu.toString())
    if (!xml) continue
    const locs = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => m[1].replace(/&amp;/g, "&"))
    // A sitemap index lists other sitemaps: read the first one.
    if (/<sitemapindex/i.test(xml) && locs[0]) {
      const inner = await get(locs[0])
      const innerLocs = inner ? [...inner.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => m[1].replace(/&amp;/g, "&")) : []
      return { url: locs[0], urls: innerLocs.filter((u) => { try { return new URL(u).origin === origin.origin } catch { return false } }) }
    }
    return { url: cu.toString(), urls: locs.filter((u) => { try { return new URL(u).origin === origin.origin } catch { return false } }) }
  }
  return { url: null, urls: [] }
}

export function pickPages(start: URL, listed: string[], links: string[], max: number): string[] {
  const norm = (u: string) => { const x = new URL(u); x.hash = ""; return x.toString().replace(/\/$/, "") }
  const out: string[] = []
  for (const u of [start.toString(), ...listed, ...links]) {
    try {
      const n = norm(u)
      if (new URL(n).origin !== start.origin) continue
      if (/\.(pdf|jpe?g|png|gif|svg|webp|zip|xml|txt|ics)$/i.test(new URL(n).pathname)) continue
      if (!out.includes(n)) out.push(n)
    } catch { /* skip */ }
    if (out.length >= max) break
  }
  return out
}

async function scanPage(ctx: BrowserContext, url: string): Promise<PageResult> {
  const t0 = Date.now()
  const page = await ctx.newPage()
  try {
    const res = await page.goto(url, { waitUntil: "domcontentloaded", timeout: PAGE_TIMEOUT })
    // Give images and scripts a few seconds, but don't let a slow embed (maps, chat widgets) fail the page.
    await page.waitForLoadState("load", { timeout: 4000 }).catch(() => {})
    await page.waitForTimeout(500)
    await page.addScriptTag({ content: axe.source })
    // axe waits up to 60 s by default for frames to answer; a slow map or chat embed must not hang the scan.
    // Cross-origin frames don't have axe injected, so their content isn't tested (axe lists them under "check by hand").
    const run = page.evaluate(async (tags) => {
      const w = window as unknown as { axe: { run: (ctx: Document, opts: unknown) => Promise<{ violations: unknown[]; incomplete: unknown[] }> } }
      return w.axe.run(document, { runOnly: { type: "tag", values: tags }, resultTypes: ["violations", "incomplete"], frameWaitTime: 2000, pingWaitTime: 500 })
    }, [...WCAG_TAGS, "best-practice"])
    const out = (await Promise.race([run, new Promise((_, rej) => setTimeout(() => rej(new Error(`axe-core didn't finish within ${AXE_TIMEOUT / 1000} s`)), AXE_TIMEOUT))])) as { violations: RawRule[]; incomplete: RawRule[] }
    return { url: page.url(), title: await page.title(), status: res?.status() ?? null, ms: Date.now() - t0, violations: out.violations.map(simplify), incomplete: out.incomplete.map(simplify) }
  } catch (e) {
    return { url, title: "", status: null, ms: Date.now() - t0, error: e instanceof Error ? e.message.split("\n")[0].slice(0, 200) : "Failed to load", violations: [], incomplete: [] }
  } finally {
    await page.close().catch(() => {})
  }
}

interface RawRule { id: string; impact: RuleResult["impact"]; help: string; helpUrl: string; tags: string[]; nodes: { target: unknown[]; html: string; failureSummary?: string }[] }
const simplify = (r: RawRule): RuleResult => ({
  id: r.id, impact: r.impact, help: r.help, helpUrl: r.helpUrl, tags: r.tags,
  nodes: r.nodes.slice(0, 25).map((n) => ({ target: n.target.map(String).join(" "), html: clip(n.html), summary: clip(n.failureSummary ?? "", 600) })),
})

/** Stop starting new pages after this long, so a scan finishes inside the function's time limit. */
export const SCAN_BUDGET_MS = Number(process.env.BANISTER_SCAN_BUDGET_MS ?? 28_000)

export async function scanSite(raw: string, opts: { maxPages?: number; budgetMs?: number; onProgress?: (p: Progress) => void } = {}): Promise<Report> {
  const checked = await checkUrl(raw)
  if (!checked.ok) throw new Error(checked.reason)
  const start = checked.url
  const max = Math.max(1, Math.min(opts.maxPages ?? MAX_PAGES, MAX_PAGES))
  const t0 = Date.now()
  const emit = opts.onProgress ?? (() => {})
  emit({ type: "status", message: "Reading the sitemap" })
  const sm = await sitemapUrls(start)
  emit({ type: "status", message: "Starting the browser" })
  const { browser, label } = await launch()
  try {
    const ctx = await browser.newContext({ userAgent: UA, viewport: { width: 1280, height: 900 }, javaScriptEnabled: true, serviceWorkers: "block" })
    // Every request the page makes is checked too, so a page can't pull the browser onto a private network.
    await ctx.route("**/*", async (route) => {
      const u = new URL(route.request().url())
      if (u.protocol === "data:" || u.protocol === "blob:") return route.continue()
      if (!/^https?:$/.test(u.protocol) || !(await hostIsPublic(u.hostname))) return route.abort("blockedbyclient")
      const type = route.request().resourceType()
      if (type === "media") return route.abort("blockedbyclient")
      return route.continue()
    })
    let links: string[] = []
    if (sm.urls.length < max) {
      // No (or a short) sitemap: take same-site links from the start page.
      const p = await ctx.newPage()
      try {
        await p.goto(start.toString(), { waitUntil: "domcontentloaded", timeout: PAGE_TIMEOUT })
        links = await p.$$eval("a[href]", (as) => as.map((a) => (a as HTMLAnchorElement).href))
      } catch { /* the page scan will report the error */ } finally { await p.close().catch(() => {}) }
    }
    const urls = pickPages(start, sm.urls, links, max)
    const pages: PageResult[] = []
    const skipped: string[] = []
    const budget = opts.budgetMs ?? SCAN_BUDGET_MS
    for (const [i, u] of urls.entries()) {
      if (Date.now() - t0 > budget) { skipped.push(...urls.slice(i)); break }
      emit({ type: "page", url: u, index: i, total: urls.length })
      let r = await scanPage(ctx, u)
      // One retry for a page that timed out or failed to load, if there's time left.
      if (r.error && Date.now() - t0 < budget) r = await scanPage(ctx, u)
      pages.push(r)
      emit({ type: "page", url: u, index: i + 1, total: urls.length, result: r })
    }
    await ctx.close()
    return {
      id: `r_${Date.now().toString(36)}`, site: start.origin, startedAt: new Date(t0).toISOString(), ms: Date.now() - t0,
      engine: { axe: axe.version, browser: label, runner: "playwright-core" }, standard: "WCAG 2.2 AA",
      sitemap: { found: !!sm.url, url: sm.url, listed: sm.urls.length }, pages, ...(skipped.length ? { skipped } : {}),
    }
  } finally {
    await browser.close().catch(() => {})
  }
}
