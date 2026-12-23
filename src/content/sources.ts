/** Every figure on the site comes from one of these. Checked 24 December 2026. */
export const CHECKED = "24 December 2026"

export interface Source { id: string; title: string; publisher: string; date: string; url: string; fact: string }

export const SOURCES: Source[] = [
  { id: "usablenet", title: "2025 Year-End Digital Accessibility Lawsuit Report", publisher: "UsableNet", date: "data to 14 Dec 2025; editor's note Dec 2026", url: "https://info.usablenet.com/2025-year-end-digital-accessibility-lawsuit-report-plain-text",
    fact: "5,114 ADA digital accessibility lawsuits were filed in 2025: 3,210 in federal courts and 1,904 in New York and California state courts. Food service businesses were 21% of them, second after e-commerce (70%)." },
  { id: "seyfarth", title: "Federal Court Website Accessibility Lawsuit Filings Bounce Back in 2025", publisher: "Seyfarth Shaw, ADA Title III blog", date: "25 Mar 2026", url: "https://www.adatitleiii.com/2026/03/federal-court-website-accessibility-lawsuit-filings-bounce-back-in-2025/",
    fact: "3,117 website accessibility lawsuits were filed in US federal courts in 2025, up from 2,452 in 2024. Illinois was third of all states, with 585." },
  { id: "eaa", title: "Directive (EU) 2019/882, the European Accessibility Act", publisher: "EUR-Lex", date: "17 Apr 2019", url: "https://eur-lex.europa.eu/eli/dir/2019/882/oj",
    fact: "Applies to services provided to consumers after 28 June 2025, including e-commerce services (Art. 2(2)(f)). Member states set penalties that are \"effective, proportionate and dissuasive\" (Art. 30). Microenterprises providing services (fewer than 10 staff and turnover or balance sheet up to EUR 2 million) are exempt from the service requirements (Art. 3(23), Art. 4(5))." },
  { id: "bfsg", title: "Barrierefreiheitsstärkungsgesetz (BFSG) § 37", publisher: "German Federal Ministry of Justice", date: "in force 28 Jun 2025", url: "https://www.gesetze-im-internet.de/bfsg/__37.html",
    fact: "Germany's EAA law sets fines of up to EUR 100,000 for the most serious breaches and up to EUR 10,000 for others." },
  { id: "wcag22", title: "WCAG 2.2 is a W3C Recommendation", publisher: "W3C WAI", date: "5 Oct 2023", url: "https://www.w3.org/WAI/news/2023-10-05/wcag22rec",
    fact: "WCAG 2.2 became a W3C web standard on 5 October 2023. The current edition is dated 12 December 2024." },
  { id: "doj", title: "Title II web accessibility rule, deadlines extended", publisher: "US Department of Justice (Federal Register 2026-07663)", date: "20 Apr 2026", url: "https://www.govinfo.gov/content/pkg/FR-2026-04-20/html/2026-07663.htm",
    fact: "The DOJ rule for state and local government websites uses WCAG 2.1 level AA. Compliance dates moved to 26 April 2027 (populations of 50,000+) and 26 April 2028 (smaller entities)." },
  { id: "deque", title: "Automated testing study identifies 57 percent of digital accessibility issues", publisher: "Deque Systems (maker of axe-core)", date: "10 Mar 2021", url: "https://www.deque.com/blog/automated-testing-study-identifies-57-percent-of-digital-accessibility-issues/",
    fact: "Across 2,000+ audits, automated tests fully covered 57% of accessibility issues on average, counted by number of issues. This is the vendor's own data." },
  { id: "gds", title: "What we found when we tested tools on the world's least-accessible webpage", publisher: "UK Government Digital Service", date: "24 Feb 2017", url: "https://accessibility.blog.gov.uk/2017/02/24/what-we-found-when-we-tested-tools-on-the-worlds-least-accessible-webpage/",
    fact: "Ten automated tools together found 71% of 143 known failures. 29% weren't found by any tool, and the best single tool found 41%." },
  { id: "ftc", title: "FTC order requires accessiBe to pay $1 million", publisher: "US Federal Trade Commission", date: "3 Jan 2025 (final order 22 Apr 2025)", url: "https://www.ftc.gov/news-events/news/press-releases/2025/01/ftc-order-requires-online-marketer-pay-1-million-deceptive-claims-its-ai-product-could-make-websites",
    fact: "The FTC alleged that the overlay product accessWidget \"did not make all user websites WCAG-compliant\", and that reviews were presented as independent when they weren't. accessiBe agreed to pay $1 million." },
  { id: "overlay", title: "Overlay Fact Sheet", publisher: "overlayfactsheet.com (1,048 signatories)", date: "undated", url: "https://overlayfactsheet.com/en/",
    fact: "Accessibility practitioners and disabled users say overlay widgets cannot make a site compliant, can get in the way of assistive technology, and advocate removing them in favour of fixing the site itself." },
]

export const source = (id: string) => SOURCES.find((s) => s.id === id)!
