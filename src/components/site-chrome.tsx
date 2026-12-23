import Link from "next/link"
import { Wordmark } from "./brand"

const NAV = [
  { href: "/compare", label: "Before and after" },
  { href: "/report/before", label: "Sample report" },
  { href: "/statement", label: "Statement" },
  { href: "/manual-checks", label: "Manual checks" },
  { href: "/method", label: "Method" },
]

export function Header() {
  return (
    <header className="border-b border-line bg-paper">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-2 sm:px-6">
        <Link href="/" className="flex min-h-11 items-center" aria-label="Banister home"><Wordmark /></Link>
        <nav aria-label="Main" className="-mx-2.5 w-full sm:mx-0 sm:w-auto">
          <ul className="flex flex-wrap items-center whitespace-nowrap text-[0.95rem]">
            {NAV.map((n) => <li key={n.href}><Link href={n.href} className="flex min-h-11 items-center px-2.5 text-ink-2 hover:text-ink">{n.label}</Link></li>)}
          </ul>
        </nav>
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line">
      <div className="mx-auto max-w-6xl space-y-2 px-4 py-8 text-sm text-ink-2 sm:px-6 prose-a">
        <p>Banister reports say what an automated scan found on the pages tested, on the date shown. A scan is not a legal opinion and doesn&apos;t make a site &quot;compliant&quot;: automated tools find only part of the issues, so the manual checks still matter.</p>
        <p>The Chicago restaurant group in the demo, Halsted Table Group, is fictional. Its site was built for this demo.</p>
        <p>Banister is a Boolean Works product · <a href="https://booleanworks.com">booleanworks.com</a> · <a href="https://github.com/boolean-works/banister-accessibility-fix">Source on GitHub</a></p>
      </div>
    </footer>
  )
}
