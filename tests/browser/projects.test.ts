import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import { openSite, type Tab } from "./chrome.ts";

let site: Awaited<ReturnType<typeof openSite>>;
before(async () => { site = await openSite(); });
after(() => site.close());

const VIEW = { width: 1280, height: 800 };
// The names of the projects a visitor can see.
const names = (tab: Tab) => tab.eval<string[]>("[...document.querySelectorAll('main h2')].filter((h) => h.offsetParent).map((h) => h.textContent)");
const WORK = ["Azure Firewall Migration", "ServiceNow Data Pipeline", "VMware to Hyper-V Migration"], OWN = ["Calcie", "TechConcepts"];
const press = async (tab: Tab, key: string) => { for (const type of ["keyDown", "keyUp"]) await tab.send("Input.dispatchKeyEvent", { type, key, code: key }); };
const chosen = (name: string) => `document.querySelector('[role=tab][aria-selected=true]')?.textContent === '${name}'`;
// The switch works once the page has taken over from its static HTML.
const ready = (tab: Tab) => tab.until("Object.keys(document.querySelector('main [role=tab]') ?? {}).some((key) => key.startsWith('__react'))");

test("Projects opens on Professional, and arrow keys move between the tabs", async () => {
  await using tab = await site.open("/projects/", VIEW);
  await ready(tab);
  assert.deepEqual(await names(tab), WORK);
  await tab.eval("document.querySelector('[role=tab][aria-selected=true]').focus()");
  await press(tab, "ArrowRight");
  await tab.until(chosen("Personal"));
  assert.deepEqual(await names(tab), OWN);
  assert.equal(await tab.eval("document.activeElement.textContent"), "Personal");
  await tab.until("location.pathname + location.search === '/projects/?kind=personal'");
  for (const [key, name] of [["ArrowRight", "Professional"], ["End", "Personal"], ["Home", "Professional"], ["ArrowLeft", "Personal"]]) {
    await press(tab, key);
    await tab.until(chosen(name));
    assert.equal(await tab.eval("document.activeElement.textContent"), name, key);
  }
});

test("only the chosen tab is in the tab order, and each names its panel", async () => {
  await using tab = await site.open("/projects/", VIEW);
  await ready(tab);
  assert.deepEqual(await tab.eval("[...document.querySelectorAll('[role=tab]')].map((t) => [t.textContent, t.tabIndex, document.getElementById(t.getAttribute('aria-controls'))?.getAttribute('aria-labelledby') === t.id])"),
    [["Professional", 0, true], ["Personal", -1, true]]);
});

test("a click picks a tab, and picking Professional again clears the address", async () => {
  await using tab = await site.open("/projects/", VIEW);
  await ready(tab);
  await tab.eval("[...document.querySelectorAll('[role=tab]')][1].click()");
  await tab.until(chosen("Personal"));
  await tab.eval("[...document.querySelectorAll('[role=tab]')][0].click()");
  await tab.until(chosen("Professional"));
  await tab.until("location.pathname + location.search === '/projects/'");
});

test("the address opens on Personal, and an unknown kind opens on Professional", async () => {
  await using tab = await site.open("/projects/?kind=personal", VIEW);
  await tab.until(chosen("Personal"));
  assert.deepEqual(await names(tab), OWN);
  assert.deepEqual(tab.errors, []);
  await using other = await site.open("/projects/?kind=nope", VIEW);
  await ready(other);
  assert.deepEqual(await names(other), WORK);
});

for (const [kind, link, list] of [["Professional", "/projects/azure/", WORK], ["Personal", "/projects/techconcepts/", OWN]] as const) {
  test(`Back from a ${kind} write-up returns to ${kind}`, async () => {
    await using tab = await site.open("/projects/", VIEW);
    await ready(tab);
    if (kind === "Personal") {
      await tab.eval("[...document.querySelectorAll('[role=tab]')][1].click()");
      await tab.until("location.search === '?kind=personal'");
    }
    await tab.eval(`document.querySelector('main a[href="${link}"]').click()`);
    await tab.until(`location.pathname === '${link}'`);
    await tab.eval("history.back()");
    await tab.until(`location.pathname === '/projects/' && ${chosen(kind)}`);
    assert.deepEqual(await names(tab), [...list]);
  });
}

test("without JavaScript, every project can be read", async () => {
  await using tab = await site.open("/projects/", { ...VIEW, js: false });
  assert.deepEqual(await names(tab), [...WORK, ...OWN]);
});

test("a series' notes fold open on the Blog page", async () => {
  await using tab = await site.open("/blog/", { width: 390, height: 844 });
  const seen = () => tab.eval("[...document.querySelectorAll('details')].map((d) => d.querySelector('li a').checkVisibility())");
  assert.deepEqual(await seen(), [false, false, false, false]);
  await tab.eval("document.querySelector('summary').click()");
  assert.deepEqual(await seen(), [true, false, false, false]);
  assert.ok((await tab.eval<number>("document.documentElement.scrollWidth")) <= 390);
});

test("All projects goes back to the tab that lists the project", async () => {
  for (const [slug, kind] of [["techconcepts", "Personal"], ["azure", "Professional"]]) {
    await using tab = await site.open(`/projects/${slug}/`, VIEW);
    await tab.eval("document.querySelector('.back').click()");
    await tab.until(`location.pathname === '/projects/' && ${chosen(kind)}`);
  }
});

test("a phone never breaks Hyper-V at its hyphen in a write-up's title or summary", async () => {
  for (const width of [320, 390, 430]) {
    await using tab = await site.open("/projects/hyperv/", { width, height: 844 });
    const lines = await tab.eval<number[]>(`(() => { const walk = document.createTreeWalker(document.querySelector("main"), NodeFilter.SHOW_TEXT), range = document.createRange(), found = [];
      for (let node; (node = walk.nextNode());) if (node.parentElement.closest("h1, .big")) for (const { index } of node.data.matchAll(/Hyper-V/g)) { range.setStart(node, index); range.setEnd(node, index + 7); found.push(new Set([...range.getClientRects()].map((r) => r.top)).size); }
      return found; })()`);
    assert.deepEqual(lines, [1, 1], `${width}`);
  }
});
