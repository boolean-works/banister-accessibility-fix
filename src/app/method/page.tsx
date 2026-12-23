import type { Metadata } from "next"
import Link from "next/link"
import { CHECKED, SOURCES } from "@/content/sources"
import { MAX_PAGES } from "@/lib/scan"
import { WCAG_TAGS } from "@/lib/wcag"
import axe from "axe-core"

export const metadata: Metadata = { title: "Method, limits and sources", description: "How Banister scans, what automated testing can't find, why code fixes instead of overlays, and the sources for every figure." }

export default function Method() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 prose-a">
      <h1 className="text-3xl font-semibold sm:text-4xl">Method, limits and sources</h1>

      <h2 id="scanner" className="mt-10 text-2xl font-semibold">What the scanner does</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5">
        <li>Opens each page in headless Chromium, waits for it to load (up to 4 seconds for slow embeds; 12 seconds to open the page and 12 for the tests), then runs <a href="https://github.com/dequelabs/axe-core">axe-core</a> {axe.version} inside the page.</li>
        <li>On this site, Chromium comes from <a href="https://github.com/Sparticuz/chromium">@sparticuz/chromium</a>, a build made for serverless functions, driven by playwright-core. Run locally, it uses Playwright&apos;s Chromium. Every report records which browser ran it.</li>
        <li>Runs the rules tagged {WCAG_TAGS.map((t) => <code key={t} className="mr-1">{t}</code>)} plus axe&apos;s best-practice rules. Best-practice results are shown separately and never counted as WCAG failures.</li>
        <li>Picks up to {MAX_PAGES} pages: the address you give, then URLs from the sitemap named in robots.txt or at /sitemap.xml, then links on the first page if the sitemap is short.</li>
        <li>Each failure is filed under the first WCAG 2.2 level A or AA success criterion in the rule&apos;s tags, with a plain-English explanation and fix for the rules small business sites usually fail.</li>
        <li>Results axe can&apos;t decide (for example text over images) are listed as &quot;check by hand&quot;, not counted as passes or failures.</li>
        <li>Content inside frames from other sites (map embeds, booking or chat widgets) isn&apos;t tested; the frame itself is checked for a title, and axe lists it under &quot;check by hand&quot;.</li>
      </ul>

      <h3 className="mt-6 text-lg font-semibold">Guardrails on the public scanner</h3>
      <ul className="mt-2 list-disc space-y-2 pl-5">
        <li>Public http and https addresses only, on ports 80 and 443. Addresses that resolve to private networks are refused, and every request the page makes is checked the same way.</li>
        <li>6 scans per 10 minutes per visitor and 2 at a time per server, counted in memory. A scan stops starting new pages after 28 seconds so it finishes inside the functionA scan stops starting new pages after about 42 seconds so it finishes inside the function&apos;s 60-second limit.apos;s 60-second limit; pages it skips are listed in the report.</li>
        <li>Video and audio aren&apos;t downloaded. Nothing is stored: the report goes to your browser only, and the statement page reads it from this tab.</li>
      </ul>

      <h2 id="coverage" className="mt-10 text-2xl font-semibold">What automated testing can&apos;t find</h2>
      <p className="mt-3">Automated tools find only part of the issues. When the UK Government Digital Service tested ten tools on a page with 143 known failures, the best single tool found 41% and all ten together found 71%. <a href="#src-gds">[GDS]</a> Deque, which makes axe-core, reports that automated tests fully covered 57% of issues across its audits; that&apos;s the vendor&apos;s own data, counted by number of issues. <a href="#src-deque">[Deque]</a></p>
      <p className="mt-3">What&apos;s left needs a person: whether alt text is accurate, whether the keyboard order makes sense, whether captions match the audio, whether colour is the only signal. That&apos;s what the <Link href="/manual-checks">manual checks</Link> are for. A clean Banister report means &quot;no automated failures on the pages tested, on that date&quot;. It doesn&apos;t mean the site meets WCAG 2.2 AA until the manual checks are done.</p>

      <h2 id="overlays" className="mt-10 text-2xl font-semibold">Why code fixes, not overlays</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5">
        <li>An overlay is a script that adds a toolbar and edits the page after it loads. The source stays the same, so a fix lasts only as long as the script loads and guesses right.</li>
        <li>Screen readers and other assistive technology already do what most overlay toolbars offer, and an overlay can get in their way. Over a thousand practitioners and disabled users have signed a call to stop using them. <a href="#src-overlay">[Overlay Fact Sheet]</a></li>
        <li>The US Federal Trade Commission alleged that accessiBe&apos;s overlay &quot;did not make all user websites WCAG-compliant&quot; and that reviews of it were presented as independent when they weren&apos;t. The company agreed to pay $1 million (final order April 2025). <a href="#src-ftc">[FTC]</a></li>
        <li>Fixing the template is usually a small change: one colour token, one label pattern, one button component. Every page that uses it is fixed at once. The <Link href="/compare">sample site</Link> needed changes in 12 source files.</li>
      </ul>

      <h2 id="law" className="mt-10 text-2xl font-semibold">The law, briefly</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5">
        <li><strong>United States:</strong> businesses open to the public are sued under Title III of the Americans with Disabilities Act over inaccessible websites. 5,114 such suits were filed in 2025 <a href="#src-usablenet">[UsableNet]</a>, 3,117 of them in federal court, 585 in Illinois <a href="#src-seyfarth">[Seyfarth]</a>. The Department of Justice&apos;s rule for state and local government sites uses WCAG 2.1 AA, with deadlines now in 2027 and 2028. <a href="#src-doj">[DOJ]</a></li>
        <li><strong>European Union:</strong> the European Accessibility Act applies to e-commerce and other consumer services since 28 June 2025. Each country sets its own penalties; Germany&apos;s go up to €100,000. Service businesses with fewer than 10 staff and up to €2 million turnover or balance sheet are exempt. <a href="#src-eaa">[EAA]</a> <a href="#src-bfsg">[BFSG]</a></li>
        <li><strong>Standard:</strong> WCAG 2.2 has been a W3C Recommendation since 5 October 2023 and includes everything in 2.1 except 4.1.1 Parsing. <a href="#src-wcag22">[W3C]</a></li>
      </ul>
      <p className="mt-3 text-ink-2">This is a summary for context, not legal advice.</p>

      <h2 id="sources" className="mt-10 text-2xl font-semibold">Sources</h2>
      <p className="mt-2 text-ink-2">All checked {CHECKED}.</p>
      <ol className="mt-4 space-y-4">
        {SOURCES.map((s) => (
          <li key={s.id} id={`src-${s.id}`} className="scroll-mt-4 rounded-lg border border-line bg-card p-4">
            <p className="font-semibold"><a href={s.url}>{s.title}</a></p>
            <p className="text-sm text-ink-2">{s.publisher} · {s.date}</p>
            <p className="mt-2">{s.fact}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
