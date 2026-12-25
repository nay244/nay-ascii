import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import { openSite } from "./chrome.ts";

let site: Awaited<ReturnType<typeof openSite>>;
before(async () => { site = await openSite(); });
after(() => site.close());

for (const [width, height] of [[1280, 620], [1366, 625], [1280, 700], [1280, 720], [1536, 730], [1440, 765], [1280, 800], [1440, 900], [1920, 945], [1920, 1080], [2560, 1300]]) {
  test(`the career fits ${width}×${height}`, async () => {
    await using tab = await site.open("/career/", { width, height });
    assert.ok((await tab.eval<number>("document.documentElement.scrollHeight")) <= height);
    assert.ok((await tab.eval<number>("parseFloat(getComputedStyle(document.querySelector('.page-career li')).fontSize)")) >= 13);
    // The name of the page starts below the header's links.
    assert.ok(await tab.eval("document.querySelector('.page-career h1').getBoundingClientRect().top >= document.querySelector('.hdr nav a').getBoundingClientRect().bottom - 10"));
  });
}

test("a small window scrolls and cuts nothing off", async () => {
  await using tab = await site.open("/career/", { width: 1024, height: 600 });
  assert.equal(await tab.eval("document.documentElement.scrollWidth"), 1024);
  assert.ok(await tab.eval("[...document.querySelectorAll('.page-career *')].every((el) => el.getBoundingClientRect().bottom <= document.documentElement.scrollHeight)"));
});
