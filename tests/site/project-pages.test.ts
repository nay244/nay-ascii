import assert from "node:assert/strict";
import test from "node:test";
import { blocksOf, hasMockups, hrefs, mockData, page, visibleText } from "./helpers.ts";

const SLUGS = ["techconcepts", "azure", "servicenow", "hyperv"];

test("write-ups match the mockup, block by block", { skip: !hasMockups }, () => {
  const { PROJECTS } = mockData("projects-data.js", ["PROJECTS"]);
  for (const p of PROJECTS.filter((p: any) => p.id !== "roluna" && p.id !== "techconcepts")) {
    // A span that keeps a word whole isn't a gap between words.
    const text = visibleText(page(`/projects/${p.id}`).replace(/<span class="keep">([^<]*)<\/span>/g, "$1"));
    // The old drawings and their captions are gone; every other word stays.
    for (const block of blocksOf(p.body.replace(/<figure[\s\S]*?<\/figure>/g, ""))) assert.ok(text.includes(block), `${p.id}: ${block}`);
    assert.ok(text.includes(visibleText(p.lede)));
  }
});

test("each write-up has its still pictures, once each, and no animated ones", () => {
  const want = { azure: ["azure-before", "azure"], servicenow: ["servicenow"], hyperv: ["hyperv"], techconcepts: ["techconcepts"] };
  for (const [s, figures] of Object.entries(want)) {
    const html = page(`/projects/${s}`);
    assert.deepEqual([...html.matchAll(/data-figure="([^"]+)"/g)].map((m) => m[1]), figures, s);
    assert.doesNotMatch(html, /data-piece=|class="pager"/, s);
  }
});

test("one link leads back to all projects, on the tab that lists this one", () => {
  for (const s of SLUGS) assert.deepEqual([...page(`/projects/${s}`).matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>All projects<\/a>/g)].map((m) => m[1]), [s === "techconcepts" ? "/projects/?kind=personal" : "/projects/"], s);
});

test("headings step down one level at a time", () => {
  for (const s of SLUGS) {
    const levels = [...page(`/projects/${s}`).matchAll(/<h([1-6])\b/g)].map((m) => Number(m[1]));
    assert.equal(levels[0], 1, s);
    assert.equal(levels.filter((level) => level === 1).length, 1, s);
    levels.forEach((level, i) => assert.ok(i === 0 || level <= levels[i - 1] + 1, `${s}: h${levels[i - 1]} then h${level}`));
  }
});

test("the Hyper-V timeline matches the plan, and the plan says its numbers are approximate", () => {
  const text = visibleText(page("/projects/hyperv"));
  for (const q of ["How many VMs", "What was tested", "How did the cutover", "Also missing", "résumé", "typical", "isn’t a record"]) assert.ok(!text.includes(q), q);
  assert.doesNotMatch(page("/projects/hyperv"), /class="todo"/);
  const [timeline, plan] = text.split("The plan for 213 servers");
  assert.ok(plan, "no plan heading");
  for (const step of ["phase 1 · before anything moved", "phase 2 · wave 0, in the lab", "phase 3 · waves 1 to 5", "213 servers in all", "over 200 production servers", "Zero production downtime", "May 2026", "November 14"]) assert.ok(timeline.includes(step), step);
  for (const word of ["inventory", "lab", "waves"]) assert.ok(timeline.includes(word), word);
  assert.ok(plan.includes("roughly how the move was planned, tested and run live"));
  assert.ok(plan.includes("approximate"));
  for (const fact of ["The total of 213 is exact", "The deadline was November 14", "over 180%", "finished in May 2026"]) assert.ok(plan.includes(fact), fact);
  for (const heading of ["Plan: know what’s moving", "Test: prove it before production", "Execute: the same runbook every time", "Rollback", "Who does what"]) assert.ok(plan.includes(heading), heading);
});

test("the Hyper-V waves add up to 213 servers, over 200 of them production", () => {
  const text = visibleText(page("/projects/hyperv"));
  const sizes = [...text.matchAll(/~(\d+) production/g)].map((m) => Number(m[1]));
  assert.equal(sizes.length, 4);
  const production = sizes.reduce((a, b) => a + b, 0);
  assert.ok(production > 200);
  const other = text.match(/Development and test servers\s*~(\d+)/);
  assert.ok(other, "no non-production wave");
  assert.equal(production + Number(other[1]), 213);
});

test("the TechConcepts write-up links to the live site and says what is ready", () => {
  const html = page("/projects/techconcepts");
  assert.ok(hrefs(html).includes("https://techconcepts.naaay-naing.workers.dev"));
  const text = visibleText(html);
  for (const now of ["30 lessons", "How the Internet Works", "Networking Concepts", "You press Enter. Then what?", "CompTIA A+", "Cryptography", "AI Concepts", "Privilege Escalation", "Threat & Vulnerability Management", "two independent sources"]) assert.ok(text.includes(now), now);
});

test("nothing on the site still describes the old TechConcepts", () => {
  for (const path of ["/projects/techconcepts", "/projects"]) {
    const html = page(path);
    for (const old of ["4 of 20", "of its 20 lessons", "It plans 20 lessons", "everyday comparison", "time estimate", "Four more tracks", "starting with networking"]) assert.ok(!visibleText(html).includes(old), `${path}: ${old}`);
    assert.doesNotMatch(html, /techconcepts\/lesson\.jpg/, path);
  }
});

test("no Partners on project pages", () => {
  for (const s of SLUGS) assert.ok(!/partners/i.test(visibleText(page(`/projects/${s}`))), s);
});

test("page metadata uses the project title", () => assert.match(page("/projects/azure"), /<title>Azure Firewall Migration · Nay Naing<\/title>/));

test("a project page marks only the projects link as the current page", () => {
  const html = page("/projects/azure");
  assert.equal([...html.matchAll(/aria-current/g)].length, 1);
  const [link] = [...html.matchAll(/<a\b[^>]*aria-current="page"[^>]*>/g)];
  assert.ok(link, "no link is marked");
  assert.match(link[0], /href="\/projects\/"/);
});
