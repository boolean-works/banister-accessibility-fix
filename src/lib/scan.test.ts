import assert from "node:assert/strict"
import { createServer } from "node:http"
import { test } from "node:test"
import { pickPages, sitemapUrls } from "./scan"

test("pickPages: start first, same origin, no files or duplicates, capped", () => {
  const start = new URL("https://shop.example.com/")
  const out = pickPages(start, ["https://shop.example.com/menu", "https://shop.example.com/menu/", "https://other.example.com/x", "https://shop.example.com/menu.pdf"], ["https://shop.example.com/about#team", "https://shop.example.com/contact", "https://shop.example.com/more"], 4)
  assert.deepEqual(out, ["https://shop.example.com", "https://shop.example.com/menu", "https://shop.example.com/about", "https://shop.example.com/contact"])
})

test("sitemapUrls reads robots.txt, follows a sitemap index, keeps same origin", async () => {
  const server = createServer((req, res) => {
    const origin = `http://${req.headers.host}`
    if (req.url === "/robots.txt") return res.end(`User-agent: *\nSitemap: ${origin}/index.xml\n`)
    if (req.url === "/index.xml") return res.end(`<sitemapindex><sitemap><loc>${origin}/pages.xml</loc></sitemap></sitemapindex>`)
    if (req.url === "/pages.xml") return res.end(`<urlset><url><loc>${origin}/</loc></url><url><loc>${origin}/a?x=1&amp;y=2</loc></url><url><loc>https://elsewhere.example/</loc></url></urlset>`)
    res.statusCode = 404; res.end()
  })
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r))
  const port = (server.address() as { port: number }).port
  try {
    const sm = await sitemapUrls(new URL(`http://127.0.0.1:${port}/`))
    assert.equal(sm.url, `http://127.0.0.1:${port}/pages.xml`)
    assert.deepEqual(sm.urls, [`http://127.0.0.1:${port}/`, `http://127.0.0.1:${port}/a?x=1&y=2`])
  } finally { server.close() }
})

test("no sitemap: empty list, not an error", async () => {
  const server = createServer((_req, res) => { res.statusCode = 404; res.end() })
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r))
  const port = (server.address() as { port: number }).port
  try { assert.deepEqual(await sitemapUrls(new URL(`http://127.0.0.1:${port}/`)), { url: null, urls: [] }) } finally { server.close() }
})
