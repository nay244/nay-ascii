import assert from "node:assert/strict";
import test from "node:test";
import { hasMockups, mockData, page, visibleText } from "./helpers.ts";

test("the days and spending match the mockup", { skip: !hasMockups }, () => {
  const { DAYS, SPEND } = mockData("post.html", ["DAYS", "SPEND"], "const days");
  const text = visibleText(page("/blog/japan-2023"));
  DAYS.forEach(([when, place, acts]: [string, string, string[]], i: number) => {
    assert.ok(text.includes(`${place} day ${i + 1} · ${when}`), `day ${i + 1}`);
    for (const a of acts) assert.ok(text.includes(a), a);
  });
  for (const [name] of SPEND) assert.ok(text.includes(name), name);
});
test("the corrected headings are in place", () => {
  const text = visibleText(page("/blog/japan-2023"));
  for (const d of ["Tokyo day 8 · Oct 29", "Tokyo day 10 · Oct 31", "Nikko day 13 · Nov 3"]) assert.ok(text.includes(d), d);
});
test("the Japan map is still, and keeps its stops", () => {
  const html = page("/blog/japan-2023");
  assert.match(html, /data-figure="japan-map"/);
  assert.doesNotMatch(html, /data-piece=|data-art=/);
  for (const s of ["Tokyo", "Nikko", "Kanazawa", "Hakone", "Kyoto", "Osaka", "Nara"]) assert.match(html, new RegExp(`<text[^>]*>${s}</text>`), s);
  // The two stops still to be named, and nothing else on the page, are marked as such.
  assert.equal((html.match(/<text[^>]*class="[^"]*\btodo\b[^"]*"[^>]*>\?</g) ?? []).length, 2);
  assert.equal((html.match(/class="[^"]*\btodo\b/g) ?? []).length, 2);
});
test("the numbers stay", () => {
  const text = visibleText(page("/blog/japan-2023"));
  for (const s of ["~$68", "~$2,750", "$1,250", "~$290.80", "¥12,122 spent", "¥1,212 spent"]) assert.ok(text.includes(s), s);
});
test("each bar shows its share, and the facts read label first", { skip: !hasMockups }, () => {
  const { SPEND } = mockData("post.html", ["SPEND"], "const days");
  const html = page("/blog/japan-2023"), text = visibleText(html);
  for (const [name, p] of SPEND) assert.ok(text.includes(`${name} ${p}%`), name);
  assert.equal([...html.matchAll(/class="bar" style="[^"]*--p:\s*[\d.]+/g)].length, SPEND.length);
  assert.ok(text.includes("days 15 total spent ~$2,750 avg. spent per day ~$68 konbinis visited 31"));
});
test("the log has all fifteen days, and headings go down without a gap", () => {
  const html = page("/blog/japan-2023");
  assert.equal([...html.matchAll(/class="place">/g)].length, 15);
  const levels = [...html.matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
  levels.forEach((level, i) => assert.ok(level <= (levels[i - 1] ?? 0) + 1, `h${levels[i - 1]} then h${level}`));
});
test("the page is titled, has one h1, and marks only the blog link as current", () => {
  const html = page("/blog/japan-2023");
  assert.ok(html.includes("<title>Japan 2023 · Nay Naing</title>"));
  assert.equal([...html.matchAll(/<h1\b/g)].length, 1);
  const current = [...html.matchAll(/<a\b[^>]*aria-current="page"[^>]*>/g)];
  assert.equal(current.length, 1);
  assert.match(current[0][0], /href="\/blog\/"/);
});
