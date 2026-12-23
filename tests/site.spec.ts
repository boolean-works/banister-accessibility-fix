import { expect, test } from "@playwright/test"
import after from "../src/content/reports/after.json" with { type: "json" }
import before from "../src/content/reports/before.json" with { type: "json" }
import { summarise } from "../src/lib/report"
import type { Report } from "../src/lib/types"
import { FIXED_SAMPLE, noOverclaims, noSidewaysScroll, PAGES, selfAudit, tapTargets } from "./helpers"

const B = summarise(before as Report)
const A = summarise(after as Report)

for (const path of PAGES) {
  test(`${path}: loads, fits, 44px targets, no overclaims, passes its own audit`, async ({ page }) => {
    const res = await page.goto(path)
    expect(res?.status()).toBe(200)
    await expect(page.locator("h1").first()).toBeVisible()
    await expect(page.getByText("Banister is a Boolean Works product")).toBeVisible()
    await noSidewaysScroll(page)
    await tapTargets(page)
    await noOverclaims(page)
    await selfAudit(page)
  })
}

test("home: the outcome is on the first screen, numbers from the committed scans", async ({ page, isMobile }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Fix it in the code")
  const proof = isMobile ? page.locator("p.md\\:hidden") : page.getByRole("complementary")
  await expect(proof).toContainText(String(B.wcagIssues))
  await expect(proof).toBeInViewport()
  await expect(page.getByLabel("Your website address")).toBeVisible()
  await expect(page.getByText("lowers the risk of an ADA lawsuit")).toBeVisible()
})

test("home: every source citation resolves to an entry on /method", async ({ page }) => {
  await page.goto("/")
  const hrefs = await page.locator("sup a").evaluateAll((as) => as.map((a) => a.getAttribute("href")))
  expect(hrefs.length).toBeGreaterThanOrEqual(8)
  await page.goto("/method")
  for (const h of hrefs) await expect(page.locator(h!.replace("/method", ""))).toHaveCount(1)
  await expect(page.getByText("All checked 24 December 2026.")).toBeVisible()
})

test("compare: per-criterion counts from both scans", async ({ page }) => {
  await page.goto("/compare")
  await expect(page.getByRole("heading", { level: 1 })).toContainText(`${B.wcagIssues} automated failures as built, ${A.wcagIssues} after`)
  const rows = page.getByRole("table").first().locator("tbody tr")
  await expect(rows).toHaveCount(B.failingCriteria.length)
  await expect(page.getByRole("row", { name: /1\.4\.3 Contrast/ })).toContainText("6.1:1")
})

test("sample report: criteria open to the fix, impact filter, pages table", async ({ page }) => {
  await page.goto("/report/before")
  await expect(page.getByRole("heading", { level: 1 })).toContainText(`${B.wcagIssues} automated WCAG 2.2 AA failures`)
  const contrast = page.getByRole("button", { name: /1\.4\.3 Contrast \(Minimum\)/ })
  await contrast.click()
  await expect(contrast).toHaveAttribute("aria-expanded", "true")
  await expect(page.getByText("Fix in the code:").filter({ visible: true }).first()).toBeVisible()
  await page.getByRole("button", { name: /Show all \d+ failing elements/ }).first().click()
  await page.getByRole("radio", { name: /^critical/i }).click()
  await expect(page.getByRole("radio", { name: /^critical/i })).toBeChecked()
  await expect(page.getByRole("button", { name: /1\.4\.3 Contrast/ })).toHaveCount(0)
  await page.getByRole("tab", { name: /Pages/ }).click()
  await expect(page.getByRole("grid", { name: "Pages tested" }).getByRole("row")).toHaveCount(B.pagesTested + 1)
})

test("statement: partially conformant until manual checks are ticked", async ({ page }) => {
  await page.goto("/statement")
  const preview = page.getByRole("tabpanel")
  await expect(preview).toContainText("partially conformant")
  await page.locator("label", { hasText: "The manual checks are done" }).click()
  await expect(page.getByRole("checkbox", { name: /manual checks are done/ })).toBeChecked()
  await expect(preview).toContainText("meet WCAG 2.2 level AA on the pages tested, on")
  await page.locator("label", { hasText: "Sample site as built" }).click()
  await expect(page.getByRole("radio", { name: "Sample site as built" })).toBeChecked()
  await expect(preview).toContainText("partially conformant")
  await expect(preview).toContainText("1.4.3 Contrast (Minimum)")
  const dl = page.waitForEvent("download")
  await page.getByRole("button", { name: "Download .md" }).click()
  expect((await dl).suggestedFilename()).toBe("accessibility-statement.md")
})

test("manual checks: ticks count and survive a reload", async ({ page }) => {
  await page.goto("/manual-checks")
  await expect(page.getByRole("checkbox")).toHaveCount(12)
  await page.locator("label", { hasText: "Use the whole site with only a keyboard" }).click()
  await expect(page.getByRole("meter")).toHaveAttribute("aria-valuenow", "1")
  await page.reload()
  await expect(page.getByRole("checkbox", { name: /Use the whole site with only a keyboard/ })).toBeChecked()
})

test("API refuses private addresses", async ({ request }) => {
  const res = await request.post("/api/scan", { data: { url: "http://169.254.169.254/latest/meta-data/" } })
  expect(res.status()).toBe(400)
  expect((await res.json()).error).toMatch(/private network/)
})

test("real scan of the fixed sample site, streamed into the report", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "one real scan per run keeps inside the rate limit")
  test.setTimeout(90_000)
  await page.goto(`/scan?url=${encodeURIComponent(FIXED_SAMPLE)}`)
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/Scanning|No automated/)
  await expect(page.getByRole("heading", { level: 1 })).toContainText("No automated WCAG 2.2 AA failures on the 5 pages tested", { timeout: 75_000 })
  await expect(page.getByText(/axe-core 4\.\d+\.\d+ in (Playwright Chromium|@sparticuz\/chromium)/)).toBeVisible()
  await page.getByRole("link", { name: "Write the accessibility statement" }).click()
  await expect(page.getByRole("radio", { name: /Your last scan \(banister-sample-restaurant-site-fix\.vercel\.app\)/ })).toBeChecked()
})

test("real scan of the as-built sample site finds failures, grouped by criterion", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "the desktop project scans the fixed site")
  test.setTimeout(90_000)
  await page.goto(`/scan?url=${encodeURIComponent("https://banister-sample-restaurant-site.vercel.app")}`)
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/\d+ automated WCAG 2\.2 AA failures across \d+ success criteria on the 5 pages tested/, { timeout: 75_000 })
  await expect(page.getByRole("button", { name: /3\.1\.1 Language of Page/ })).toBeVisible()
  await noSidewaysScroll(page)
})
