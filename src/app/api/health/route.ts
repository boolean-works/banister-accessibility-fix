import { connection } from "next/server"
import axe from "axe-core"

export async function GET() {
  await connection()
  return Response.json({ ok: true, axe: axe.version, chromium: process.env.VERCEL ? "@sparticuz/chromium" : "playwright" }, { headers: { "cache-control": "no-store" } })
}
