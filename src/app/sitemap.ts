import type { MetadataRoute } from "next"
import { SITE } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/scan", "/compare", "/report/before", "/report/after", "/statement", "/manual-checks", "/method"].map((p) => ({ url: `${SITE}${p}` }))
}
