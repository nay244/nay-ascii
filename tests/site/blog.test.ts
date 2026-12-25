import assert from "node:assert/strict";
import test from "node:test";
import { SERIES } from "../../src/content/blog.ts";
import { hasMockups, hrefs, mockData, page, visibleText } from "./helpers.ts";

test("the post, then four series, each with a picture and all its notes", () => {
  const html = page("/blog"), links = hrefs(html), text = visibleText(html);
  assert.deepEqual([...html.matchAll(/data-figure="([^"]+)"/g)].map((m) => m[1]), ["japan", "japanese", "wgu", "az900", "data"]);
  assert.ok(links.includes("/blog/japan-2023/"));
  for (const s of SERIES) {
    assert.ok(links.includes(`/blog/${s.id}/`), s.id);
    assert.ok(text.includes(`${s.notes.length} notes`), s.id);
    assert.ok(text.includes(s.sum), s.id);
    for (const n of s.notes) assert.ok(links.includes(`/blog/${s.id}/${n.slug}/`), n.slug);
  }
  assert.doesNotMatch(html, /data-piece=/);
});
test("the front page's names are links, and the notes start folded", () => {
  const html = page("/blog");
  assert.deepEqual([...html.matchAll(/<h2[^>]*><a[^>]*href="([^"]+)"/g)].map((m) => m[1]), ["/blog/japan-2023/", "/blog/japanese/", "/blog/wgu/", "/blog/az900/", "/blog/data/"]);
  assert.equal([...html.matchAll(/<details>/g)].length, 4);
  assert.ok(visibleText(html).includes("31 konbini visits and about $2,750 all in"));
});
test("each series page runs its picked art", () => {
  const picks = { japanese: "autumn-pagoda-maples", wgu: "owl-blink", az900: "cloud-drift", data: "blog-data-notebook" };
  for (const [s, piece] of Object.entries(picks)) {
    assert.match(page(`/blog/${s}`), new RegExp(`data-piece="${piece}"`), s);
  }
});
test("series copy matches the mockup", { skip: !hasMockups }, () => {
  const { SERIES } = mockData("blog-data.js", ["SERIES"]);
  for (const s of SERIES) {
    const text = visibleText(page(`/blog/${s.id}`));
    assert.ok(text.includes(s.sum));
    for (const n of s.notes) assert.ok(text.includes(n.includes(" · ") ? n.split(" · ")[1] : n), n);
  }
});
test("Japanese is grouped and credited", () => {
  const text = visibleText(page("/blog/japanese"));
  for (const g of ["start here", "writing system", "grammar and pronunciation", "how to study", "questions"]) assert.ok(text.includes(g), g);
  assert.ok(text.includes("Morg Systems"));
});
test("series link to their notes and to the next series", () => {
  const h = hrefs(page("/blog/wgu"));
  assert.ok(h.includes("/blog/wgu/d204-the-data-analytics-journey/"));
  assert.ok(h.includes("/blog/az900/") && h.includes("/blog/"));
});
test("the pages are titled, have one h1, and mark only the blog link as current", () => {
  const titles: Record<string, string> = { "/blog": "Blog", "/blog/japanese": "Japanese", "/blog/wgu": "WGU · M.S. Data Analytics", "/blog/az900": "AZ-900", "/blog/data": "Data analytics" };
  for (const [route, title] of Object.entries(titles)) {
    const html = page(route);
    assert.ok(html.includes(`<title>${title} · Nay Naing</title>`), route);
    assert.equal([...html.matchAll(/<h1\b/g)].length, 1, route);
    const current = [...html.matchAll(/<a\b[^>]*aria-current="page"[^>]*>/g)];
    assert.equal(current.length, 1, route);
    assert.match(current[0][0], /href="\/blog\/"/, route);
  }
});
test("only Japanese carries the credit, in the mockup's words", () => {
  const html = page("/blog/japanese");
  assert.ok(visibleText(html).includes("All notes here were written by Morg: Morg Systems ↗"));
  assert.ok(hrefs(html).includes("https://morg.systems/Japanese"));
  for (const s of ["wgu", "az900", "data"]) assert.ok(!visibleText(page(`/blog/${s}`)).includes("written by"), s);
});
test("the numbers run on through the groups, and a course code takes the place of one", () => {
  const japanese = page("/blog/japanese");
  assert.equal([...japanese.matchAll(/class="num">(\d\d)</g)].map((m) => m[1]).join(), Array.from({ length: 38 }, (_, i) => String(i + 1).padStart(2, "0")).join());
  const wgu = page("/blog/wgu");
  assert.match(wgu, /class="num">D204</);
  assert.match(wgu, /class="num">D214</);
  assert.doesNotMatch(wgu, /class="num">\d\d</);
  assert.match(page("/blog/az900"), /class="num">01</);
});
