import assert from "node:assert/strict"
import { test } from "node:test"
import after from "../content/reports/after.json"
import before from "../content/reports/before.json"
import { statement } from "./statement"
import type { Report } from "./types"

const input = { org: "Halsted Table Group", website: "example.com", email: "access@example.com", responseDays: 5, manualDone: false }

test("partially conformant until the scan passes and manual checks are done", () => {
  assert.match(statement(after as Report, input), /\*\*partially conformant\*\*/)
  assert.match(statement(before as Report, { ...input, manualDone: true }), /\*\*partially conformant\*\*/)
  const full = statement(after as Report, { ...input, manualDone: true })
  assert.match(full, /meet WCAG 2\.2 level AA on the pages tested, on December \d+, 2026/)
  assert.doesNotMatch(full, /partially/)
})

test("lists known issues from the scan, pages tested and contact", () => {
  const md = statement(before as Report, { ...input, phone: "(312) 555-0140" })
  assert.match(md, /1\.4\.3 Contrast \(Minimum\) \(level AA\)/)
  assert.match(md, /Pages tested \(5\)/)
  assert.match(md, /Phone: \(312\) 555-0140/)
  assert.match(md, /within 5 business days/)
  assert.match(md, /Manual checks: not yet completed/)
})

test("never claims compliance or a guarantee", () => {
  for (const r of [before, after]) for (const manualDone of [true, false]) {
    assert.doesNotMatch(statement(r as Report, { ...input, manualDone }), /compliant|lawsuit|guarantee|certif/i)
  }
})
