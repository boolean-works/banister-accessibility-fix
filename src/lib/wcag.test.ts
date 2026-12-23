import assert from "node:assert/strict"
import { test } from "node:test"
import { CRITERIA, criterion, scFromTag } from "./wcag"

test("WCAG 2.2 has 55 A/AA criteria, 31 A and 24 AA, without 4.1.1", () => {
  assert.equal(CRITERIA.length, 55)
  assert.equal(CRITERIA.filter((c) => c.level === "A").length, 31)
  assert.equal(CRITERIA.filter((c) => c.level === "AA").length, 24)
  assert.equal(criterion("4.1.1"), undefined)
  assert.equal(new Set(CRITERIA.map((c) => c.id)).size, 55)
})

test("the six A/AA criteria new in 2.2 are flagged", () => {
  assert.deepEqual(CRITERIA.filter((c) => c.new22).map((c) => c.id).sort(), ["2.4.11", "2.5.7", "2.5.8", "3.2.6", "3.3.7", "3.3.8"])
})

test("axe tags map to criterion ids", () => {
  assert.equal(scFromTag("wcag1410"), "1.4.10")
  assert.equal(scFromTag("wcag111"), "1.1.1")
  assert.equal(scFromTag("wcag258"), "2.5.8")
  assert.equal(scFromTag("wcag2aa"), null)
  assert.equal(scFromTag("best-practice"), null)
})
