import { lookup } from "node:dns/promises"
import { isIP } from "node:net"

/**
 * Stops the scanner being used to reach private networks (SSRF): only http(s)
 * on ports 80/443, and the host must resolve to public addresses only.
 * BANISTER_ALLOW_LOCAL=1 allows localhost, for running tests against a local site.
 */
export function isPrivateIp(ip: string): boolean {
  if (ip.includes(":")) {
    const v = ip.toLowerCase()
    if (v === "::1" || v === "::") return true
    if (v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80")) return true
    const mapped = v.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/)
    return mapped ? isPrivateIp(mapped[1]) : false
  }
  const [a, b] = ip.split(".").map(Number)
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224
}

const allowLocal = () => process.env.BANISTER_ALLOW_LOCAL === "1"
const hostCache = new Map<string, Promise<boolean>>()

export async function hostIsPublic(host: string): Promise<boolean> {
  const h = host.replace(/^\[|\]$/g, "")
  if (allowLocal() && (h === "localhost" || h === "127.0.0.1")) return true
  if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h.endsWith(".internal")) return false
  if (isIP(h)) return !isPrivateIp(h)
  let p = hostCache.get(h)
  if (!p) {
    p = lookup(h, { all: true }).then((rs) => rs.length > 0 && rs.every((r) => !isPrivateIp(r.address)), () => false)
    hostCache.set(h, p)
    if (hostCache.size > 500) hostCache.clear()
  }
  return p
}

export async function checkUrl(raw: string): Promise<{ ok: true; url: URL } | { ok: false; reason: string }> {
  let url: URL
  try { url = new URL(/^https?:\/\//i.test(raw.trim()) ? raw.trim() : `https://${raw.trim()}`) } catch { return { ok: false, reason: "That isn't a web address." } }
  if (url.protocol !== "https:" && url.protocol !== "http:") return { ok: false, reason: "Only http and https addresses can be scanned." }
  if (url.username || url.password) return { ok: false, reason: "Addresses with a username or password can't be scanned." }
  const local = allowLocal() && (url.hostname === "localhost" || url.hostname === "127.0.0.1")
  if (url.port && !["80", "443"].includes(url.port) && !local) return { ok: false, reason: "Only standard web ports (80 and 443) can be scanned." }
  if (!(await hostIsPublic(url.hostname))) return { ok: false, reason: "That address points to a private network or doesn't resolve, so it can't be scanned." }
  url.hash = ""
  return { ok: true, url }
}
