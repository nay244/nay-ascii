import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { BASE_PATH } from "../../src/lib/base.ts";
import { blocksOf, hrefs, page, visibleText } from "./helpers.ts";

const GARDEN = ["/persona/projects", "/persona/blog", "/persona/career"];
const mainOf = (html: string) => html.match(/<main[\s\S]*<\/main>/)![0];

// The text of every stylesheet a page links to.
const styles = (html: string) => [...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*>/g)].map(([tag]) => readFileSync(join("out", tag.match(/href="([^"]+)"/)![1].slice(BASE_PATH.length)), "utf8")).join("");

test("Home has one Click me, and no other page does", () => {
  assert.deepEqual([...page("/").matchAll(/<a[^>]*href="([^"]+)"[^>]*>Click me<\/a>/g)].map((m) => m[1]), [`${BASE_PATH}/persona/`]);
  for (const route of ["/persona", ...GARDEN, "/projects", "/career", "/blog"]) assert.ok(!visibleText(page(route)).includes("Click me"), route);
});

test("the Persona Home says what Home says, and leads back to it", () => {
  const html = page("/persona"), text = visibleText(html), home = visibleText(page("/"));
  assert.match(html, /<h1[^>]*>Nay Naing<\/h1>/);
  for (const words of ["Security Engineer / Data Analyst, passionate about building the future for the people.", home.match(/“Whenever[^”]+”/)![0], "N.R. Walker (2016)", "Now building Calcie An iPhone app for logging food, weight and workouts."]) {
    assert.ok(home.includes(words), words);
    assert.ok(text.includes(words), words);
  }
  const links = hrefs(html);
  for (const to of ["/", "/persona/projects/", "/persona/blog/", "/persona/career/", "/persona/projects/?kind=personal", "https://www.linkedin.com/in/naaay-naing/", "https://github.com/nay244/"]) assert.ok(links.includes(to.startsWith("/") ? BASE_PATH + to : to), to);
  assert.match(html, /<a(?=[^>]*href="[^"]*\/")[^>]*>(?:(?!<\/a>)[\s\S])*Change back/);
  assert.match(html, /<meta name="robots" content="noindex/);
});

test("the garden's Projects, Blog and Career say what the main look's do", () => {
  for (const route of GARDEN) {
    const html = page(route), plain = page(route.replace("/persona", "")), words = visibleText(mainOf(html));
    const blocks = [...blocksOf(mainOf(plain)), ...[...plain.matchAll(/<h[12][^>]*>[\s\S]*?<\/h[12]>/g)].map(([h]) => visibleText(h))].filter(Boolean);
    assert.ok(blocks.length > 8, route);
    for (const block of blocks) assert.ok(words.includes(block), `${route} is missing: ${block}`);
    // Everything the plain page links to beyond the site's own pages, and every write-up, post and note.
    const links = hrefs(mainOf(html));
    for (const to of hrefs(mainOf(plain)).filter((href) => /^https:|^\/(projects|blog)\/./.test(href))) assert.ok(links.includes(to), `${route} has no link to ${to}`);
    assert.equal([...html.matchAll(/<h1/g)].length, 1, route);
    assert.match(html, /<meta name="robots" content="noindex/, route);
  }
});

test("each garden page links to the others, to its own Home, and back to itself in the main look", () => {
  for (const route of GARDEN) {
    const header = page(route).match(/<header[\s\S]*?<\/header>/)![0];
    assert.deepEqual(hrefs(header), ["/persona/", ...GARDEN.map((to) => `${to}/`), `${route.replace("/persona", "")}/`]);
    assert.match(header, new RegExp(`<a(?=[^>]*href="${route}/")(?=[^>]*aria-current="page")`));
    assert.match(header, /Change back<\/a>/);
  }
});

test("neither look's styles or fonts reach the other's pages", () => {
  assert.match(styles(page("/persona")), /\.menu/);
  for (const route of ["/persona", ...GARDEN]) assert.doesNotMatch(styles(page(route)), /geist|\.water|--lotus/i, route);
  for (const route of ["/", "/projects", "/blog", "/career", "/404.html"]) {
    const html = route.endsWith(".html") ? readFileSync("out/404.html", "utf8") : page(route), css = styles(html);
    assert.doesNotMatch(html, /barlow|dela_/i, `${route} loads a Persona font`);
    assert.match(css, /geist/i, route);
    assert.doesNotMatch(css, /barlow|dela|\.scene|--rise/i, route);
  }
});

test("the Persona fonts ship with their licenses", () => {
  for (const font of ["barlow", "dela-gothic"]) assert.match(readFileSync(`out/third-party/${font}/LICENSE.txt`, "utf8"), /SIL OPEN FONT LICENSE/i);
});
