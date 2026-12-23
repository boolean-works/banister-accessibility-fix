import after from "./reports/after.json"
import before from "./reports/before.json"
import type { Report } from "@/lib/types"

export const SAMPLE = {
  group: "Halsted Table Group",
  city: "Chicago",
  repo: "https://github.com/boolean-works/banister-sample-restaurant-site",
  before: { url: "https://banister-sample-restaurant-site.vercel.app", branch: "main", report: before as Report },
  after: { url: "https://banister-sample-restaurant-site-fix.vercel.app", branch: "fixed", report: after as Report },
}
