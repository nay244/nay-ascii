import assert from "node:assert/strict";
import test from "node:test";
import { SERIES } from "../../src/content/blog.ts";
import { getNote, hasContents } from "../../src/lib/notes.ts";
import { hrefs, page, visibleText } from "./helpers.ts";

test("all 57 note pages exist", () => {
  for (const s of SERIES) for (const n of s.notes) assert.ok(page(`/blog/${s.id}/${n.slug}`).length > 0, n.slug);
});
test("a note says where it sits, in words", () => {
  assert.ok(visibleText(page("/blog/japanese/kanji")).includes("Note 6 of 38, writing system"));
  assert.ok(visibleText(page("/blog/wgu/d204-the-data-analytics-journey")).includes("D204, note 1 of 11 The Data Analytics Journey"));
  assert.ok(visibleText(page("/blog/az900/cost-governance")).includes("Note 5 of 5"));
  assert.doesNotMatch(page("/blog/japanese/kanji"), /class="trail"/);
});
test("Japanese notes carry the credit, and the others don't", () => {
  const h = page("/blog/japanese/japanese-primer");
  assert.ok(visibleText(h).includes("Written by Morg, from Morg Systems ↗"));
  assert.ok(hrefs(h).includes("https://morg.systems/Japanese"));
  assert.ok(!visibleText(page("/blog/az900/cost-governance")).includes("Morg"));
});
test("no note shows read time", () => {
  for (const s of SERIES) for (const n of s.notes) assert.doesNotMatch(visibleText(page(`/blog/${s.id}/${n.slug}`)), /\bmin read\b/, n.slug);
});
test("the contents list appears only on long notes", () => {
  for (const s of SERIES) for (const n of s.notes) {
    const { toc, words } = getNote(s.id, n.slug);
    assert.equal(/class="toc"/.test(page(`/blog/${s.id}/${n.slug}`)), hasContents(toc, words), n.slug);
  }
});
test("previous and next walk the series and return at the ends", () => {
  const first = hrefs(page("/blog/data/excel"));
  assert.ok(first.includes("/blog/data/") && first.includes("/blog/data/pluralsight-excel/"));
  assert.ok(hrefs(page("/blog/data/python")).includes("/blog/data/"));
});
test("note text is in the HTML", () => assert.match(page("/blog/japanese/japanese-primer"), /READ THIS FIRST/));

// The tests below go beyond the brief's.
test("a note is titled by its name, without the course code", () => {
  assert.match(page("/blog/wgu/d204-the-data-analytics-journey"), /<title>The Data Analytics Journey · Nay Naing<\/title>/);
  assert.match(page("/blog/az900/cost-governance"), /<title>Cost &amp; Governance · Nay Naing<\/title>/);
});
test("the first and last notes lead back to the series, in the series' short name", () => {
  const first = visibleText(page("/blog/wgu/d204-the-data-analytics-journey"));
  assert.ok(first.includes("Back to WGU") && first.includes("← back to the series WGU") && first.includes("next → Data Acquisition"));
  const last = visibleText(page("/blog/wgu/d214-data-analytics-graduate-capstone"));
  assert.ok(last.includes("← previous Advanced Data Analytics") && last.includes("end of the series → all WGU notes"));
});
test("contents entries read as text, with no entity showing", () => {
  for (const [s, n, entry] of [
    ["az900", "azure-services", "Storage Account Types & Services"],
    ["az900", "identity-security", "Security Frameworks & Models"],
    ["japanese", "japanese-sentence-structure-da-explained", "Advanced: Details & Extras"],
  ]) {
    const text = visibleText(page(`/blog/${s}/${n}`));
    assert.ok(text.includes(entry), entry);
    assert.doesNotMatch(text, /&(amp|lt|gt|quot|#\d+);/, `${s}/${n}`);
  }
});
