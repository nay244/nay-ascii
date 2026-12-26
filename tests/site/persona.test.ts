import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { BASE_PATH } from "../../src/lib/base.ts";
import { hrefs, page, visibleText } from "./helpers.ts";

// The text of every stylesheet a page links to.
const styles = (html: string) => [...html.matchAll(/<link[^>]*rel="stylesheet"[^>]*>/g)].map(([tag]) => readFileSync(join("out", tag.match(/href="([^"]+)"/)![1].slice(BASE_PATH.length)), "utf8")).join("");

test("Home has one Click me, and no other page does", () => {
  assert.deepEqual([...page("/").matchAll(/<a[^>]*href="([^"]+)"[^>]*>Click me<\/a>/g)].map((m) => m[1]), [`${BASE_PATH}/persona/`]);
  for (const route of ["/persona", "/projects", "/career", "/blog"]) assert.ok(!visibleText(page(route)).includes("Click me"), route);
});

test("the Persona Home says what Home says, and leads back to it", () => {
  const html = page("/persona"), text = visibleText(html), home = visibleText(page("/"));
  assert.match(html, /<h1[^>]*>Nay Naing<\/h1>/);
  for (const words of ["Security Engineer / Data Analyst, passionate about building the future for the people.", home.match(/“Whenever[^”]+”/)![0], "N.R. Walker (2016)", "Now building Calcie An iPhone app for logging food, weight and workouts."]) {
    assert.ok(home.includes(words), words);
    assert.ok(text.includes(words), words);
  }
  const links = hrefs(html);
  for (const to of ["/", "/projects/", "/blog/", "/career/", "/projects/?kind=personal", "https://www.linkedin.com/in/naaay-naing/", "https://github.com/nay244/"]) assert.ok(links.includes(to.startsWith("/") ? BASE_PATH + to : to), to);
  assert.match(html, /<a(?=[^>]*href="[^"]*\/")[^>]*>(?:(?!<\/a>)[\s\S])*Change back/);
  assert.match(html, /<meta name="robots" content="noindex/);
});

test("neither look's styles or fonts reach the other's pages", () => {
  const persona = styles(page("/persona"));
  assert.match(persona, /\.menu/);
  assert.doesNotMatch(persona, /geist|\.water|--lotus/i);
  for (const route of ["/", "/projects", "/career", "/404.html"]) {
    const html = route.endsWith(".html") ? readFileSync("out/404.html", "utf8") : page(route), css = styles(html);
    assert.doesNotMatch(html, /barlow|dela_/i, `${route} loads a Persona font`);
    assert.match(css, /geist/i, route);
    assert.doesNotMatch(css, /barlow|dela|\.scene|--rise/i, route);
  }
});

test("the Persona fonts ship with their licenses", () => {
  for (const font of ["barlow", "dela-gothic"]) assert.match(readFileSync(`out/third-party/${font}/LICENSE.txt`, "utf8"), /SIL OPEN FONT LICENSE/i);
});
