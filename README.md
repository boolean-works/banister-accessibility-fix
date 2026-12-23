# Banister

**Website accessibility audit and fix.** Banister scans a website in a real browser, files every failure under the WCAG 2.2 success criterion it breaks, explains it in plain English, and gives the code change that fixes it. It adds the checks no scanner can do and writes an accessibility statement from the results.

- Live: https://banister-accessibility-fix.vercel.app
- Before and after on a sample site: https://banister-accessibility-fix.vercel.app/compare
- Sample site code, with a `main` (as built) and a `fixed` branch: https://github.com/boolean-works/banister-sample-restaurant-site

![Banister cover](screenshots/cover.png)

## Who it's for, and the outcome

Small businesses in the US, UK and EU whose sites were built from a template or a page builder: restaurants, clinics, shops, trades. The outcome is **a site that meets WCAG 2.2 AA on the pages tested, which lowers the risk of an ADA lawsuit in the US and of European Accessibility Act fines in the EU.**

Why it matters, with sources (all checked 24 December 2026; full list on [/method](https://banister-accessibility-fix.vercel.app/method#sources)):

- 5,114 ADA lawsuits over websites and apps were filed in 2025, 21% of them against food service businesses ([UsableNet](https://info.usablenet.com/2025-year-end-digital-accessibility-lawsuit-report-plain-text)). 3,117 were in federal court, 585 of those in Illinois ([Seyfarth Shaw](https://www.adatitleiii.com/2026/03/federal-court-website-accessibility-lawsuit-filings-bounce-back-in-2025/)).
- The European Accessibility Act has applied to e-commerce and other consumer services since 28 June 2025. Penalties are set by each country; Germany's go up to EUR 100,000. Service businesses with fewer than 10 staff and up to EUR 2 million turnover or balance sheet are exempt ([Directive (EU) 2019/882](https://eur-lex.europa.eu/eli/dir/2019/882/oj), Art. 2(2)(f), 3(23), 4(5), 30; [BFSG § 37](https://www.gesetze-im-internet.de/bfsg/__37.html)).

**Measured on the sample site.** Halsted Table Group is a fictional Chicago restaurant group. Its site was built twice: branch `main` with the problems a typical template ships with, branch `fixed` with those problems fixed in the code. The deployed scanner (axe-core 4.14.1 in @sparticuz/chromium 158.0.8127.0 on Vercel) scanned the same five pages of each on 23 December 2026 (UTC): **90 automated WCAG 2.2 AA failures across 8 success criteria as built, 0 after the fixes**. `scripts/sample-reports.ts --via=<live origin>` produced both reports, and they're committed in `src/content/reports/`. The site reads every number from those two files.

A clean scan isn't the finish line. Automated tools find only part of the issues: in published studies one tool found 41% ([UK GDS](https://accessibility.blog.gov.uk/2017/02/24/what-we-found-when-we-tested-tools-on-the-worlds-least-accessible-webpage/)) to 57% ([Deque](https://www.deque.com/blog/automated-testing-study-identifies-57-percent-of-digital-accessibility-issues/), the vendor's own data) of them. That's why the manual checks are part of the product.

## What it does

- **Scan** (`/scan`, `POST /api/scan`): any public URL. Reads the sitemap from robots.txt or /sitemap.xml (and a sitemap index), falls back to links on the first page, and scans up to 5 pages. Each page opens in headless Chromium, gets up to 4 s for slow embeds, then runs axe-core with the `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` and `wcag22aa` tags plus best practice. Progress streams to the browser as NDJSON.
- **Report by criterion:** failures grouped under the first WCAG 2.2 A/AA success criterion in each rule's tags, worst impact first. Each has a plain-English line on what the criterion asks, a plain-English explanation of the rule, **the fix in the code** with an example (45 rules written out, the rest fall back to axe's help text), and every failing element with its selector, HTML and axe's failure summary. You can filter by impact. Best-practice results and "check by hand" results (which axe can't decide) are listed separately and never counted as failures. There's also a per-page table, and you can download the report as JSON.
- **Manual checks** (`/manual-checks`): 12 checks a tool can't do, each tied to its criteria: keyboard-only use, visible focus, screen reader names, alt text quality, colour used alone, captions, zoom and reflow, form errors, motion, PDFs, consistent help, and log-in without puzzles. Ticks are saved in the browser.
- **Accessibility statement** (`/statement`): the W3C WAI structure, filled from the sample reports or your last scan (from the tab's session storage, never the server). It lists known issues by criterion and gives contact details and a response time. It says "partially conformant" unless the scan passed **and** you confirm the manual checks found nothing. Even then it says "meet WCAG 2.2 level AA on the pages tested, on (date)". Preview, copy or download it as Markdown.
- **Before and after** (`/compare`, `/report/before`, `/report/after`): the sample site's two reports side by side, by criterion and by page, with what changed in the code. Each one has a link to scan it again live.
- **Method** (`/method`): what the scanner does and doesn't test, why code fixes and not overlays, the law in brief, and every source with the date checked.

## Guardrails

| Rule | How |
|---|---|
| Never overclaim | The product never says "ADA compliant", "lawsuit-proof", certified or guaranteed. The only verdicts are "N automated WCAG 2.2 AA failures across M criteria on the K pages tested, on (date)" and "No automated WCAG 2.2 AA failures on the K pages tested, on (date). Automated testing finds only part of the issues…". Unit tests check the wording and Playwright checks every page's text. |
| Say what automation misses | Every report carries the coverage note with sources, and links to the manual checks. A page that failed to load or was skipped blocks a pass and is named. |
| Code fixes, not overlays | `/method` explains why: overlays don't change the source and can get in the way of assistive tech. It cites the FTC's order against accessiBe ($1 million, 2025) and the Overlay Fact Sheet. The sample `fixed` branch is 12 source files of real changes. |
| No SSRF | Only http/https on ports 80/443, no credentials in the URL. The host must resolve only to public addresses (private, loopback, link-local, CGNAT, multicast and IPv4-mapped IPv6 refused). Every request the page makes inside the browser goes through the same check, and media isn't downloaded. |
| Demo can't be hammered | 6 scans per 10 minutes per IP and 2 at once per instance, in memory per instance. Bodies are capped at 4 KB. |
| Finishes inside 60 s | 12 s to open a page, 4 s for load, a 12 s cap on the axe run (axe's 60 s frame wait cut to 2 s), one retry for a failed page, and no new pages started after 28 s. Skipped pages are listed in the report. |
| Nothing stored | The report goes back to the browser and the server keeps no copy. |
| It passes its own test | Every page runs axe-core (WCAG 2.2 A/AA plus heading order and landmark rules) in the Playwright suite and must come back clean. |

## Run it

```bash
pnpm install
pnpm exec playwright install chromium   # local scans use Playwright's Chromium
pnpm dev                                # http://localhost:3000
```

| Env var | Default | What it does |
|---|---|---|
| `BANISTER_MAX_PAGES` | 5 | Most pages per scan |
| `BANISTER_SCANS_PER_10_MIN` | 6 | Scans per IP per 10 minutes |
| `BANISTER_MAX_CONCURRENT` | 2 | Scans at once per server instance |
| `BANISTER_SCAN_BUDGET_MS` | 28000 | Stop starting new pages after this long |
| `BANISTER_SPARTICUZ` | unset | `1` uses @sparticuz/chromium off Vercel too (on Vercel it's always used) |
| `BANISTER_ALLOW_LOCAL` | unset | `1` lets the scanner reach localhost, for testing a local site. Never set it in production. |

No API keys and no outside services. **Chromium on Vercel:** `@sparticuz/chromium` 158.0.1 (Chromium 158.0.8127.0) driven by `playwright-core` 1.66.1. Both are `serverExternalPackages`, and `outputFileTracingIncludes` adds the Chromium brotli files and playwright-core's `browsers.json` to the `/api/scan` function. Node 24. Every report records which browser ran it.

Regenerate the sample reports: `pnpm samples` (in-process, local Chromium) or `pnpm samples --via=https://banister-accessibility-fix.vercel.app` (through the live scanner).

## Adapters

None. Banister doesn't need an account, key or paid service. The scanner, the reports, the statement and the checklist all run on Vercel's free tier.

## Limits

- Up to 5 pages per scan, and only the page as it loads. There's no logging in, filling forms or clicking through flows, so states behind a button or a login aren't tested.
- Content inside frames from other sites (maps, booking and chat widgets) isn't tested. axe lists those frames under "check by hand".
- Rate limits are per server instance, in memory, so they reset when an instance restarts.
- The statement is a draft to read and edit before publishing. Nothing here is legal advice.
- Desktop viewport (1280×900) only. Reflow at 320px is one of the manual checks.

## Testing

- **Unit (22):** `pnpm test:unit`. Covers:
  - the WCAG 2.2 criteria table: 55 A/AA criteria, the 6 new in 2.2, 4.1.1 removed, and axe tag mapping;
  - criterion picking, summary, impact counts, failed pages, verdict wording, and the committed sample reports;
  - statement status and the forbidden words;
  - the SSRF guard (private ranges, schemes, ports, credentials, localhost);
  - sitemap and sitemap-index parsing against a local server, and page picking;
  - the API: bad body, oversized body, private address, rate limit.
- **Playwright:** `pnpm test:e2e`, desktop (1440×900) and Pixel 7. Every public page must:
  - return 200, show its h1 and the footer;
  - not scroll sideways, and keep every control at least 44px tall;
  - contain no overclaims;
  - pass Banister's own axe audit.

  Feature tests cover the home outcome and its citations, the compare counts, report disclosures, the impact filter and pages table, the statement switching to "meet… on the pages tested" only after the manual tick (and the download), checklist persistence, and the API refusing a private address. Two tests run real scans through the UI: desktop scans the fixed sample (must pass on 5 pages, then fill the statement from the scan), mobile scans the as-built sample (must fail on 5 pages, grouped by criterion). Each project skips the other's scan.
  - Local: **32 passed, 2 skipped** (the other project's real scan), 24 December 2026.
  - Live (`BASE_URL=https://banister-accessibility-fix.vercel.app pnpm test:e2e`): **32 passed, 2 skipped**, 24 December 2026.
- **Lighthouse (mobile, live, 24 December 2026):** `/`, `/scan`, `/compare`, `/report/before`, `/report/after`, `/statement`, `/manual-checks` and `/method` all scored 100 / 100 / 100 / 100. `/report/before` scored 99 for performance on the first run after the deploy and 100 on the re-run. `/scan` scored 91 for SEO on the first run because Lighthouse's robots.txt fetch timed out, and 100 on the re-run.

## Stack

Next.js 16 (App Router, Cache Components), React 19, TypeScript strict, Tailwind CSS v4, **React Aria Components** 1.23 (Tabs, Disclosure, ToggleButtonGroup, Table, ProgressBar, Meter, RadioGroup, Checkbox, NumberField, TextField), axe-core 4.14.1, playwright-core, @sparticuz/chromium, zod. Fonts: Lexend, Source Sans 3, Fira Code. Deployed on Vercel.

---

Banister is a Boolean Works product · [booleanworks.com](https://booleanworks.com). Halsted Table Group and its restaurants (Kettle & Crane, Lantern & Loaf, Pierline) are fictional sample content.
