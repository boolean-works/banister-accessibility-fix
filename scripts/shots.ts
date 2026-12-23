/**
 * Screenshots and cover images, from a running site.
 *   pnpm build && pnpm start -p 3994 & BASE_URL=http://127.0.0.1:3994 pnpm shots
 *   pnpm shots compose     (re-compose covers from existing screenshots)
 */
import { chromium, type Browser, type BrowserContextOptions, type Page } from "@playwright/test"
import { copyFile, mkdir } from "node:fs/promises"
import path from "node:path"
import { pathToFileURL } from "node:url"

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:3994"
const BEFORE = "https://banister-sample-restaurant-site.vercel.app"
const AFTER = "https://banister-sample-restaurant-site-fix.vercel.app"
const ROOT = process.cwd()
const OUT = path.join(ROOT, "screenshots")
const UPWORK = path.join(ROOT, "upwork")

async function go(page: Page, url: string, h1 = true) {
  await page.goto(url.startsWith("http") ? url : BASE + url, { waitUntil: "domcontentloaded" })
  if (h1) await page.getByRole("heading", { level: 1 }).first().waitFor()
  await page.waitForLoadState("networkidle").catch(() => {})
  await page.addStyleTag({ content: "nextjs-portal{display:none!important} *{caret-color:transparent!important}" })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(300)
}
const shot = async (page: Page, name: string, full = false) => { await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: full }); console.log("  ✓", name) }
async function scrollTo(page: Page, selector: string, offset = 24) {
  await page.locator(selector).first().evaluate((el, o) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - o), offset)
  await page.waitForTimeout(300)
}

async function desktop(browser: Browser) {
  console.log("desktop")
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: "reduce" })
  const page = await ctx.newPage()
  await go(page, "/")
  await shot(page, "desktop-home")
  await go(page, "/report/before")
  await shot(page, "desktop-report-top")
  await page.getByRole("button", { name: /1\.1\.1 Non-text Content/ }).click()
  await page.waitForTimeout(300)
  await scrollTo(page, "[role=tablist]", 16)
  await page.mouse.move(0, 0)
  await shot(page, "desktop-report-fix")
  await go(page, "/compare")
  await scrollTo(page, "h2:text('By success criterion')", 24)
  await shot(page, "desktop-compare-table")
  await go(page, "/compare")
  await shot(page, "desktop-compare")
  await go(page, "/statement")
  await shot(page, "desktop-statement")
  await go(page, "/manual-checks")
  for (const t of ["Use the whole site with only a keyboard", "You can always see where focus is"]) await page.locator("label", { hasText: t }).click()
  await page.mouse.move(0, 0)
  await shot(page, "desktop-manual")
  await go(page, "/method")
  await scrollTo(page, "#overlays", 24)
  await shot(page, "desktop-method-overlays")
  for (const [url, name] of [[BEFORE, "sample-before"], [AFTER, "sample-after"]] as const) {
    await go(page, url, false)
    await shot(page, `${name}-home`)
  }
  await ctx.close()
  // The sample site's booking form after pressing Book with nothing filled in, at a narrow width so it reads in a pair.
  const narrow = await browser.newContext({ viewport: { width: 640, height: 1060 }, deviceScaleFactor: 2, reducedMotion: "reduce" })
  const np = await narrow.newPage()
  for (const [url, name] of [[BEFORE, "sample-before"], [AFTER, "sample-after"]] as const) {
    await go(np, `${url}/reservations`, false)
    await np.getByText("Book table", { exact: true }).click()
    await np.waitForTimeout(400)
    await np.evaluate(() => window.scrollTo(0, 0))
    await np.mouse.move(0, 0)
    await shot(np, `${name}-form`)
  }
  await narrow.close()
}

const phoneCtx: BrowserContextOptions = {
  viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, reducedMotion: "reduce",
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
}

async function mobile(browser: Browser) {
  console.log("mobile")
  const ctx = await browser.newContext(phoneCtx)
  const page = await ctx.newPage()
  await go(page, "/")
  await shot(page, "mobile-home")
  await go(page, "/report/before")
  await page.getByRole("button", { name: /1\.4\.3 Contrast/ }).click()
  await scrollTo(page, "h3:has-text('1.4.3')", 12)
  await shot(page, "mobile-report")
  await go(page, "/compare")
  await scrollTo(page, "#h-before", 16)
  await shot(page, "mobile-compare")
  await ctx.close()
}

async function compose(browser: Browser) {
  console.log("compose")
  const html = pathToFileURL(path.join(ROOT, "scripts", "cover.html")).href
  const frame = (shot: string, code: string, title: string, sub: string, out: string, url?: string) =>
    ({ mode: "frame", out: path.join(UPWORK, out), w: 1600, h: 1200, q: { shot, code, title, sub, ...(url ? { url } : {}) } })
  const jobs: { mode: string; out: string; w: number; h: number; q?: Record<string, string> }[] = [
    { mode: "cover", out: path.join(OUT, "cover.png"), w: 1600, h: 1200 },
    { mode: "og", out: path.join(ROOT, "public", "og.png"), w: 1200, h: 630 },
    frame("desktop-report-fix", "02", "Every failure filed under the WCAG 2.2 criterion it breaks",
      "A plain-English explanation, the code fix with an example, and each failing element with its HTML. Filter by impact.", "02-report.png", "banister-accessibility-fix.vercel.app/report/before"),
    frame("desktop-compare-table", "03", "Sample restaurant site: 90 automated failures as built, 0 after code fixes",
      "The same five pages, scanned by the live scanner. Each criterion shows what changed in the code. No overlay widget.", "03-compare.png", "banister-accessibility-fix.vercel.app/compare"),
    { mode: "pair", out: path.join(UPWORK, "04-sample.png"), w: 1600, h: 1200,
      q: { a: "sample-before-form", b: "sample-after-form", code: "04", title: "The fix is in the code: the booking form before and after",
        sub: "Left: placeholders for labels, a red border as the only error, a div for a button. Right: labels, text errors tied to fields, a focused summary." } },
    frame("desktop-statement", "05", "An accessibility statement filled from the scan",
      "W3C WAI structure, known issues from the report, contact and response time. It says \"partially conformant\" until the manual checks are done.", "05-statement.png", "banister-accessibility-fix.vercel.app/statement"),
    frame("desktop-manual", "06", "The checks no scanner can do",
      "Keyboard order, focus, screen reader names, alt text quality, colour, captions, zoom, errors. Each tied to its WCAG criteria.", "06-manual.png", "banister-accessibility-fix.vercel.app/manual-checks"),
    { mode: "phones", out: path.join(UPWORK, "07-mobile.png"), w: 1600, h: 1200,
      q: { shots: "mobile-home,mobile-report,mobile-compare", code: "07", title: "Built to the standard it checks",
        sub: "Every page passes its own axe-core audit in the test suite. 360px with no sideways scrolling, 44px tap targets." } },
  ]
  for (const job of jobs) {
    const ctx = await browser.newContext({ viewport: { width: job.w, height: job.h }, deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    await page.goto(`${html}?${new URLSearchParams({ mode: job.mode, ...(job.q ?? {}) })}`)
    await page.evaluate(() => document.fonts.ready)
    await page.waitForFunction(() => [...document.images].every((i) => i.complete))
    await page.waitForTimeout(500)
    await page.screenshot({ path: job.out })
    await ctx.close()
    console.log("  ✓", path.relative(ROOT, job.out))
  }
  await copyFile(path.join(OUT, "cover.png"), path.join(UPWORK, "01-cover.png"))
}

async function main() {
  const only = process.argv[2]
  await mkdir(OUT, { recursive: true })
  await mkdir(UPWORK, { recursive: true })
  const browser = await chromium.launch()
  if (!only || only === "screens") { await desktop(browser); await mobile(browser) }
  if (!only || only === "compose") await compose(browser)
  await browser.close()
}

main().catch((e) => { console.error(e); process.exit(1) })
