import assert from "node:assert/strict"
import { test } from "node:test"
import { POST } from "./route"

const req = (body: unknown, ip = "203.0.113.9", headers: Record<string, string> = {}) =>
  new Request("http://localhost/api/scan", { method: "POST", headers: { "content-type": "application/json", "x-forwarded-for": ip, ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) })

test("rejects a missing or malformed body", async () => {
  assert.equal((await POST(req("not json"))).status, 400)
  assert.equal((await POST(req({ url: "" }))).status, 400)
  assert.equal((await POST(req({ url: "https://8.8.8.8", pages: 50 }))).status, 400)
})

test("rejects oversized requests", async () => {
  assert.equal((await POST(req({ url: "x" }, "203.0.113.10", { "content-length": "5000" }))).status, 413)
})

test("refuses private addresses with a reason", async () => {
  const res = await POST(req({ url: "http://169.254.169.254/" }, "203.0.113.11"))
  assert.equal(res.status, 400)
  assert.match((await res.json()).error, /private network/)
})

test("rate-limits to 6 scans per 10 minutes per IP", async () => {
  const codes: number[] = []
  for (let i = 0; i < 7; i++) codes.push((await POST(req({ url: "http://10.0.0.1/" }, "203.0.113.12"))).status)
  assert.deepEqual(codes, [400, 400, 400, 400, 400, 400, 429])
})
