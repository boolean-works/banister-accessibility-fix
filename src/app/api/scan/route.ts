import { z } from "zod"
import { clientIp, overLimit } from "@/lib/rate-limit"
import { checkUrl } from "@/lib/safe-url"
import { MAX_PAGES, scanSite, type Progress } from "@/lib/scan"

export const maxDuration = 60

const Body = z.object({ url: z.string().trim().min(1).max(2000), pages: z.number().int().min(1).max(MAX_PAGES).optional() })

/** Scans in flight on this instance. Chromium needs most of a function's memory, so keep it low. */
let running = 0
const MAX_CONCURRENT = Number(process.env.BANISTER_MAX_CONCURRENT ?? 2)
const PER_IP = Number(process.env.BANISTER_SCANS_PER_10_MIN ?? 6)

const json = (status: number, error: string) => Response.json({ error }, { status, headers: { "cache-control": "no-store" } })

/**
 * POST { url, pages? } → NDJSON stream: progress lines, then one { type: "report" } or { type: "error" } line.
 * Nothing is stored: the report goes back to the browser and the server keeps no copy.
 */
export async function POST(req: Request) {
  if (Number(req.headers.get("content-length") ?? 0) > 4096) return json(413, "Request too large.")
  let body: z.infer<typeof Body>
  try { body = Body.parse(await req.json()) } catch { return json(400, "Send a web address to scan.") }
  if (overLimit(`scan:${clientIp(req)}`, PER_IP, 10 * 60_000)) return json(429, `This demo allows ${PER_IP} scans per 10 minutes. Try again shortly.`)
  const checked = await checkUrl(body.url)
  if (!checked.ok) return json(400, checked.reason)
  if (running >= MAX_CONCURRENT) return json(503, "The scanner is busy with other scans. Try again in a minute.")
  running++
  const enc = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (o: unknown) => { try { controller.enqueue(enc.encode(JSON.stringify(o) + "\n")) } catch { /* client went away */ } }
      try {
        const report = await scanSite(checked.url.toString(), { maxPages: body.pages, onProgress: (p: Progress) => send(p.type === "page" && p.result ? { ...p, result: { url: p.result.url, error: p.result.error, violations: p.result.violations.length } } : p) })
        send({ type: "report", report })
      } catch (e) {
        send({ type: "error", message: e instanceof Error ? e.message.split("\n")[0].slice(0, 200) : "The scan failed." })
      } finally {
        running--
        controller.close()
      }
    },
  })
  return new Response(stream, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" } })
}
