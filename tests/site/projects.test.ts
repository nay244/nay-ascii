import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { getProject, PROJECTS, WRITEUPS } from "../../src/content/projects/index.ts";
import { hrefs, page, visibleText } from "./helpers.ts";

test("both groups are in the HTML, in order, each entry with its picture", () => {
  const html = page("/projects");
  assert.deepEqual([...html.matchAll(/<h2[^>]*>(?:<a[^>]*>)?([^<]+)/g)].map((m) => m[1]),
    ["Azure Firewall Migration", "ServiceNow Data Pipeline", "VMware to Hyper-V Migration", "Calcie", "TechConcepts"]);
  for (const f of ["azure", "servicenow", "hyperv", "calcie", "techconcepts"]) assert.match(html, new RegExp(`data-figure="${f}"`));
  assert.doesNotMatch(html, /roluna/i);
  for (const p of PROJECTS) assert.ok(visibleText(html).includes(p.sum), p.slug);
});

test("Calcie links to its site, TechConcepts to its site and write-up", () => {
  const links = hrefs(page("/projects"));
  for (const l of ["https://calcie.app", "https://techconcepts.naaay-naing.workers.dev", "/projects/techconcepts/"]) assert.ok(links.includes(l), l);
  assert.ok(!links.includes("/projects/calcie/"));
});

test("every entry with a write-up links to it, and Calcie has none", () => {
  assert.deepEqual(WRITEUPS.map((p) => p.slug), ["azure", "servicenow", "hyperv", "techconcepts"]);
  for (const p of WRITEUPS) assert.ok(hrefs(page("/projects")).includes(`/projects/${p.slug}/`), p.slug);
  assert.equal(getProject("calcie"), undefined);
  assert.ok(!existsSync("out/projects/calcie"));
});

test("Roluna's old address leads to Projects", () => {
  assert.equal(readFileSync("out/_redirects", "utf8"), "/projects/roluna /projects/ 301\n/projects/roluna/ /projects/ 301\n");
  assert.ok(!existsSync("out/projects/roluna"));
  assert.ok(!existsSync("out/static/roluna"));
});

test("Calcie's copy says Calories, and is about the app, not by it", () => {
  const { sum } = PROJECTS.find((p) => p.slug === "calcie")!;
  assert.match(sum, /Calorie/);
  assert.doesNotMatch(visibleText(page("/projects")), /\bk?cals?\b/i);
});
