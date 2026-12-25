import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { hasMockups, hrefs, page, visibleText } from "./helpers.ts";

test("home says what Nay wrote, and nothing removed", () => {
  const html = page("/"), text = visibleText(html);
  assert.match(html, /<h1[^>]*>Nay Naing<\/h1>/);
  assert.ok(text.includes("Security Engineer / Data Analyst, passionate about building the future for the people."));
  assert.ok(text.includes("N.R. Walker"));
  assert.ok(!hrefs(html).some((href) => href.includes("goodreads")));
  assert.ok(hrefs(html).includes("https://www.linkedin.com/in/naaay-naing/"));
  assert.ok(hrefs(html).includes("https://github.com/nay244/"));
  assert.doesNotMatch(html, /mailto:|feed the koi|class="brand"|class="mock"/);
  assert.ok(!text.includes("nay naing"));
});

test("the role comes first, then the quote, then the links", () => {
  const text = visibleText(page("/"));
  const at = ["building the future for the people.", "Whenever you find yourself", "N.R. Walker (2016)", "LinkedIn", "GitHub"].map((words) => text.indexOf(words));
  assert.ok(at.every((place, i) => place > (at[i - 1] ?? -1)), at.join());
  assert.doesNotMatch(text, /Currently working on/);
});

test("Calcie is what Nay is building now, linked to the personal projects", () => {
  const html = page("/"), text = visibleText(html);
  assert.ok(text.includes("Now building Calcie An iPhone app for logging food, weight and workouts."));
  const [link] = html.match(/<a[^>]*href="\/projects\/\?kind=personal"[^>]*>[\s\S]*?<\/a>/) ?? [];
  assert.ok(link, "no link to the personal projects");
  assert.match(link, /<img(?=[^>]*alt="Calcie[^"]+")(?=[^>]*width="644")(?=[^>]*height="1400")/);
  assert.doesNotMatch(link, /loading="lazy"/);
});

test("the quote is word for word from the mockup", { skip: !hasMockups }, () => {
  const mock = readFileSync(".superpowers/brainstorm/mockups/index.html", "utf8");
  const quote = visibleText(mock.match(/<blockquote[\s\S]*?<p>([\s\S]*?)<\/p>/)[1]);
  assert.ok(visibleText(page("/")).includes(quote));
});

test("the name is real text, and the koi are told where the words are", () => {
  const html = page("/");
  assert.match(html, /<h1(?=[^>]*data-drawn)[^>]*>Nay Naing<\/h1>/);
  assert.equal([...html.matchAll(/data-calm/g)].length >= 2, true);
});

test("the water is one canvas, on every page, hidden from screen readers", () => {
  for (const route of ["/", "/career"]) assert.equal([...page(route).matchAll(/<canvas[^>]*class="water"[^>]*aria-hidden="true"/g)].length, 1, route);
});
