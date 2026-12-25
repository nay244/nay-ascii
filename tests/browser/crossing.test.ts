import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import { openSite, type Tab } from "./chrome.ts";

type Site = Awaited<ReturnType<typeof openSite>>;
let site: Site, plain: Site;
before(async () => { [site, plain] = await Promise.all([openSite(), openSite({ webgl: false })]); });
after(() => Promise.all([site.close(), plain.close()]));

const VIEW = { width: 1280, height: 800 };
const POND = "document.documentElement.dataset.pond !== undefined";
const link = (to: string) => `document.querySelector('header a[href$="/${to}"]')`;
const readable = (path: string) => `location.pathname.endsWith('${path}') && getComputedStyle(document.querySelector('main')).opacity === '1' && document.querySelector('main').style.opacity === ''`;
// Notes the lowest opacity <main> reaches from now on.
const watch = (tab: Tab) => tab.eval("window.lowest = 1; new MutationObserver(() => { const main = document.querySelector('main'); if (main) window.lowest = Math.min(window.lowest, getComputedStyle(main).opacity); }).observe(document.body, { subtree: true, childList: true, attributes: true }); 0");

test("a click crosses to the next page and hides it for no more than 1.5 seconds", async () => {
  await using tab = await site.open("/", VIEW);
  await tab.until(POND);
  await watch(tab);
  // Timed on the page's own clock, from the new page being hidden to its opacity being cleared.
  await tab.eval(`window.hidden_ = []; new MutationObserver(() => {
    const now = performance.now(), dim = document.querySelector('main')?.style.opacity;
    if (dim && !hidden_.length) hidden_.push(now); else if (!dim && hidden_.length === 1) hidden_.push(now);
  }).observe(document.body, { subtree: true, childList: true, attributes: true }); 0`);
  await tab.eval(`${link("career/")}.click()`);
  await tab.until("window.hidden_.length === 2");
  await tab.until(readable("/career/"));
  const [from, to] = await tab.eval<number[]>("window.hidden_");
  assert.ok(to - from <= 1500, `hidden for ${to - from}ms`);
  assert.equal(await tab.eval("window.lowest"), 0, "the page never made way for the dots");
  assert.deepEqual(tab.errors, []);
});

test("pages cross to Home, and between two pages that share a layout", async () => {
  await using tab = await site.open("/projects/", VIEW);
  await tab.until(POND);
  for (const [to, path] of [["career/", "/career/"], ["", "/"]]) {
    await watch(tab);
    await tab.eval(`${link(to)}.click()`);
    await tab.until(readable(path));
    assert.equal(await tab.eval("window.lowest"), 0, path);
  }
});

test("quick clicks end on the last page", async () => {
  await using tab = await site.open("/", VIEW);
  await tab.until(POND);
  for (const to of ["projects", "blog", "career", "blog"]) await tab.eval(`${link(`${to}/`)}.click(); new Promise((r) => setTimeout(r, 120))`);
  await tab.until(readable("/blog/"));
  assert.equal(await tab.eval("document.querySelectorAll('main').length"), 1);
});

test("Back in the middle of a crossing returns to a readable page", async () => {
  await using tab = await site.open("/projects/", VIEW);
  await tab.until(POND);
  await tab.eval(`${link("blog/")}.click()`);
  await tab.until("location.pathname.endsWith('/blog/')");
  await tab.eval("history.back()");
  await tab.until(readable("/projects/"));
  assert.equal(await tab.eval("document.querySelectorAll('main').length"), 1);
});

test("Back returns to where the visitor was on the page, and a link opens a page at its top", async () => {
  await using tab = await site.open("/blog/", VIEW);
  await tab.until(POND);
  await tab.eval("scrollTo(0, 300)");
  await tab.eval(`${link("projects/")}.click()`);
  await tab.until(readable("/projects/"));
  assert.equal(await tab.eval("scrollY"), 0);
  await tab.eval("history.back()");
  await tab.until(readable("/blog/"));
  const y = await tab.eval<number>("scrollY");
  assert.ok(Math.abs(y - 300) <= 2, `at ${y}`);
});

test("a click that opens another tab, or stays on this page, changes nothing", async () => {
  await using tab = await site.open("/projects/", VIEW);
  await tab.until(POND);
  await watch(tab);
  await tab.eval("addEventListener('click', (e) => e.preventDefault())");
  await tab.eval(`${link("career/")}.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, metaKey: true }))`);
  await tab.eval(`${link("projects/")}.click()`);
  await tab.eval("new Promise((r) => setTimeout(r, 400))");
  assert.equal(await tab.eval("window.lowest"), 1);
  assert.ok(await tab.eval(`Boolean(${readable("/projects/")})`));
});

test("nothing fades for a visitor who asked for less motion", async () => {
  await using tab = await site.open("/", { ...VIEW, reduced: true });
  await tab.until(POND);
  await watch(tab);
  await tab.eval(`${link("career/")}.click()`);
  await tab.until(readable("/career/"));
  assert.equal(await tab.eval("window.lowest"), 1);
});

test("without WebGL, pages change at once", async () => {
  await using tab = await plain.open("/", VIEW);
  await watch(tab);
  await tab.eval(`${link("career/")}.click()`);
  await tab.until(readable("/career/"));
  assert.equal(await tab.eval("window.lowest"), 1);
});

test("losing the graphics context during a crossing leaves the page readable", async () => {
  await using tab = await site.open("/", VIEW);
  await tab.until(POND);
  await tab.eval(`${link("career/")}.click()`);
  await tab.until("location.pathname.endsWith('/career/')");
  await tab.eval("document.querySelector('canvas.water').getContext('webgl').getExtension('WEBGL_lose_context').loseContext()");
  await tab.until(readable("/career/"));
});

test("Back from a note finds its list still open, and the visitor where they were", async () => {
  for (const width of [1280, 390]) {
    await using tab = await site.open("/blog/", { width, height: 800 });
    await tab.until(POND);
    const list = "document.querySelector('details:has(a[href*=\"/japanese/\"])')", note = `[...${list}.querySelectorAll('a')].at(-1)`;
    await tab.eval(`${list}.querySelector('summary').click()`);
    await tab.until(`${list}.open && location.search !== ''`, 3000);
    await tab.eval(`${note}.scrollIntoView({ block: 'center' })`);
    const y = await tab.eval<number>("scrollY");
    await tab.eval(`${note}.click()`);
    await tab.until("location.pathname.startsWith('/blog/japanese/') && document.querySelector('main').style.opacity === ''");
    await tab.eval("history.back()");
    await tab.until(readable("/blog/"));
    assert.ok(await tab.eval(`${list}.open`), `${width}: folded`);
    assert.ok(Math.abs(await tab.eval<number>("scrollY") - y) <= 2, `${width}: at ${await tab.eval("scrollY")}, was ${y}`);
    // Folding it again clears the address.
    await tab.eval(`${list}.querySelector('summary').click()`);
    await tab.until("location.search === ''", 3000);
  }
});

const PICK = (name: string) => `[...document.querySelectorAll('[role=tab]')].find((t) => t.textContent === '${name}').click()`;
const OPEN = "document.querySelector('[role=tabpanel]:not([hidden])')";
const settled = (name: string) => `document.querySelector('[role=tab][aria-selected=true]')?.textContent === '${name}' && [...document.querySelectorAll('[role=tabpanel]')].every((p) => p.style.opacity === '')`;
// Notes the lowest opacity that the open tab's projects, and the page around them, reach from now on.
const watchTabs = (tab: Tab) => tab.eval(`window.low = { panel: 1, page: 1 }; new MutationObserver(() => {
  low.panel = Math.min(low.panel, getComputedStyle(${OPEN}).opacity); low.page = Math.min(low.page, getComputedStyle(document.querySelector('main')).opacity);
}).observe(document.body, { subtree: true, attributes: true }); 0`);
const tabsWork = "Object.keys(document.querySelector('main [role=tab]') ?? {}).some((key) => key.startsWith('__react'))";

test("switching project tabs crosses like a page change, and leaves the title and tabs in place", async () => {
  await using tab = await site.open("/projects/", VIEW);
  await tab.until(`${POND} && ${tabsWork}`);
  for (const name of ["Personal", "Professional"]) {
    await watchTabs(tab);
    await tab.eval(PICK(name));
    await tab.until(`low.panel === 0 && ${settled(name)}`, 5000);
    assert.equal(await tab.eval("low.page"), 1);
  }
  assert.deepEqual(tab.errors, []);
});

test("the projects link in the header crosses from Personal to Professional", async () => {
  await using tab = await site.open("/projects/?kind=personal", VIEW);
  await tab.until(`${POND} && ${tabsWork} && ${settled("Personal")}`);
  await watchTabs(tab);
  await tab.eval(`${link("projects/")}.click()`);
  await tab.until(`low.panel === 0 && ${settled("Professional")}`, 5000);
});

test("quick tab switches, and leaving in the middle of one, end on a readable page", async () => {
  await using tab = await site.open("/projects/", VIEW);
  await tab.until(`${POND} && ${tabsWork}`);
  for (const name of ["Personal", "Professional", "Personal"]) await tab.eval(`${PICK(name)}; new Promise((r) => setTimeout(r, 150))`);
  await tab.until(settled("Personal"), 5000);
  await tab.eval(`${PICK("Professional")}; new Promise((r) => setTimeout(r, 200))`);
  await tab.eval(`${link("blog/")}.click()`);
  await tab.until(readable("/blog/"));
  await tab.eval("history.back()");
  await tab.until(`${readable("/projects/")} && ${settled("Professional")}`);
});

test("tabs switch at once for less motion, and without WebGL", async () => {
  for (const [where, options] of [[site, { ...VIEW, reduced: true }], [plain, VIEW]] as const) {
    await using tab = await where.open("/projects/", options);
    await tab.until(tabsWork);
    await watchTabs(tab);
    await tab.eval(PICK("Personal"));
    await tab.until(settled("Personal"));
    assert.equal(await tab.eval("low.panel"), 1);
  }
});
