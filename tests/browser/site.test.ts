import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import { openSite } from "./chrome.ts";

let site: Awaited<ReturnType<typeof openSite>>;
before(async () => { site = await openSite(); });
after(() => site.close());

for (const route of ["/", "/projects/", "/blog/", "/career/", "/projects/azure/", "/blog/japanese/kanji/", "/blog/japan-2023/"]) {
  test(`${route} fits a phone's width and logs no errors`, async () => {
    await using tab = await site.open(route, { width: 390, height: 844 });
    assert.ok((await tab.eval<number>("document.documentElement.scrollWidth")) <= 390);
    assert.deepEqual(tab.errors, []);
  });
}

test("no text asks for a weight the font doesn't have, which browsers fake badly", async () => {
  await Promise.all(["/projects/", "/projects/azure/", "/projects/servicenow/", "/blog/", "/blog/wgu/", "/blog/wgu/d204-the-data-analytics-journey/", "/blog/japanese/kanji/", "/blog/japan-2023/", "/career/"].map(async (route) => {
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
