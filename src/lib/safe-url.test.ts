import assert from "node:assert/strict"
import { test } from "node:test"
import { checkUrl, isPrivateIp } from "./safe-url"

test("private, loopback, link-local and multicast addresses are private", () => {
  for (const ip of ["10.1.2.3", "127.0.0.1", "0.0.0.0", "169.254.169.254", "172.16.0.1", "172.31.255.255", "192.168.1.1", "100.64.0.1", "224.0.0.1", "::1", "fd00::1", "fe80::1", "::ffff:10.0.0.1"]) assert.equal(isPrivateIp(ip), true, ip)
  for (const ip of ["8.8.8.8", "172.32.0.1", "93.184.215.14", "2606:4700::1111"]) assert.equal(isPrivateIp(ip), false, ip)
})

test("checkUrl refuses what the scanner must never visit", async () => {
  delete process.env.BANISTER_ALLOW_LOCAL
  for (const u of ["file:///etc/passwd", "ftp://8.8.8.8/", "http://user:pw@8.8.8.8/", "http://8.8.8.8:8080/", "http://localhost/", "http://127.0.0.1/", "http://10.0.0.1/", "http://169.254.169.254/latest/meta-data/", "http://[::1]/", "http://printer.local/", "not a url at all"]) {
    const r = await checkUrl(u)
    assert.equal(r.ok, false, u)
  }
})

test("checkUrl accepts public addresses and adds https to a bare host", async () => {
  const r = await checkUrl("8.8.8.8/path#frag")
  assert.equal(r.ok, true)
  if (r.ok) { assert.equal(r.url.toString(), "https://8.8.8.8/path"); assert.equal(r.url.hash, "") }
})

test("BANISTER_ALLOW_LOCAL lets tests scan localhost only", async () => {
  process.env.BANISTER_ALLOW_LOCAL = "1"
  assert.equal((await checkUrl("http://localhost:3990/")).ok, true)
  assert.equal((await checkUrl("http://10.0.0.1/")).ok, false)
  delete process.env.BANISTER_ALLOW_LOCAL
})
