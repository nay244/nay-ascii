import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import { openSite } from "./chrome.ts";

let site: Awaited<ReturnType<typeof openSite>>;
before(async () => { site = await openSite(); });
after(() => site.close());

for (const route of ["/", "/persona/", "/persona/projects/", "/persona/blog/", "/persona/career/", "/projects/", "/blog/", "/career/", "/projects/azure/", "/blog/japanese/kanji/", "/blog/japan-2023/"]) {
  test(`${route} fits a phone's width and logs no errors`, async () => {
    await using tab = await site.open(route, { width: 390, height: 844 });
    assert.ok((await tab.eval<number>("document.documentElement.scrollWidth")) <= 390);
    assert.deepEqual(tab.errors, []);
  });
}

test("no text asks for a weight the font doesn't have, which browsers fake badly", async () => {
  await Promise.all(["/", "/projects/", "/projects/azure/", "/projects/servicenow/", "/blog/", "/blog/wgu/", "/blog/wgu/d204-the-data-analytics-journey/", "/blog/japanese/kanji/", "/blog/japan-2023/", "/career/"].map(async (route) => {
    await using tab = await site.open(route, { width: 1280, height: 800 });
    assert.deepEqual(await tab.eval("[...new Set([...document.querySelectorAll('body, body *')].filter((el) => getComputedStyle(el).fontWeight !== '400').map((el) => el.tagName))]"), [], route);
  }));
});

test("the ground is teal at night and jade by day", async () => {
  for (const [theme, colour] of [["dark", "rgb(12, 43, 49)"], ["light", "rgb(185, 220, 203)"]] as const) {
    await using tab = await site.open("/projects/", { width: 1280, height: 800, theme });
    assert.equal(await tab.eval("getComputedStyle(document.documentElement).backgroundColor"), colour);
  }
});

// The WCAG contrast of two colours, each as "rgb(r, g, b)".
function contrast(a: string, b: string) {
  const [x, y] = [a, b].map((colour) => {
    const [r, g, bl] = colour.match(/[\d.]+/g)!.map((n) => { const v = Number(n) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
    return .2126 * r + .7152 * g + .0722 * bl;
  }).sort((m, n) => n - m);
  return (x + .05) / (y + .05);
}

test("quiet text, text on red, red itself and the focus ring stand out enough, night and day", async () => {
  for (const theme of ["dark", "light"] as const) {
    await using tab = await site.open("/projects/", { width: 1280, height: 800, theme });
    const c = await tab.eval<Record<string, string>>(`(() => { const probe = document.body.appendChild(document.createElement("i"));
      return Object.fromEntries(["bg", "soft", "red", "on-red", "gold"].map((name) => { probe.style.color = "var(--" + name + ")"; return [name, getComputedStyle(probe).color]; })); })()`);
    for (const [a, b, least] of [["soft", "bg", 4.5], ["on-red", "red", 4.5], ["red", "bg", 3], ["gold", "bg", 3]] as const)
      assert.ok(contrast(c[a], c[b]) >= least, `${theme}: ${a} on ${b} is ${contrast(c[a], c[b]).toFixed(2)}`);
  }
});

test("without JavaScript, every page shows its name and its words", async () => {
  await Promise.all(["/", "/projects/", "/blog/", "/career/", "/projects/azure/", "/blog/japanese/kanji/"].map(async (route) => {
    await using tab = await site.open(route, { width: 1280, height: 800, js: false });
    assert.equal(await tab.eval("getComputedStyle(document.querySelector('main')).opacity"), "1", route);
    assert.ok(await tab.eval("document.querySelector('h1').checkVisibility({ opacityProperty: true, visibilityProperty: true })"), route);
    assert.ok((await tab.eval<number>("document.querySelector('main').innerText.length")) > 300, route);
  }));
});
