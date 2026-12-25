import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import { openSite, type Tab } from "./chrome.ts";

type Site = Awaited<ReturnType<typeof openSite>>;
let site: Site, plain: Site;
before(async () => { [site, plain] = await Promise.all([openSite(), openSite({ webgl: false })]); });
after(() => Promise.all([site.close(), plain.close()]));

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const POND = "document.documentElement.dataset.pond !== undefined";
// The name as ordinary text: opaque, and across more than half of the window.
async function nameShows(tab: Tab) {
  assert.equal(await tab.eval("getComputedStyle(document.querySelector('h1')).opacity"), "1");
  assert.ok(await tab.eval<boolean>("document.querySelector('h1').getBoundingClientRect().width > innerWidth / 2"));
}

for (const [width, height] of [[1280, 720], [1440, 900], [390, 844], [390, 664]]) {
  test(`Home is exactly one ${width}×${height} screen`, async () => {
    await using tab = await site.open("/", { width, height });
    await tab.until(POND);
    assert.deepEqual(await tab.eval("[document.documentElement.scrollWidth, document.documentElement.scrollHeight]"), [width, height]);
    assert.deepEqual(tab.errors, []);
  });
}

test("on a phone with the browser's bars showing, the header, name, words and Calcie keep apart", async () => {
  for (const [width, height] of [[390, 664], [375, 553], [320, 568]]) {
    await using tab = await site.open("/", { width, height });
    await tab.until(POND);
    const boxes = await tab.eval<[number, number][]>("['header', 'h1', '.intro', '.now'].map((s) => { const { top, bottom } = document.querySelector(s).getBoundingClientRect(); return [top, bottom]; })");
    for (let i = 1; i < boxes.length; i++) assert.ok(boxes[i][0] >= boxes[i - 1][1], `${width}×${height}: ${JSON.stringify(boxes)}`);
  }
});

test("the pond draws the name and keeps moving", async () => {
  await using tab = await site.open("/", { width: 1280, height: 720 });
  await tab.until(POND);
  assert.equal(await tab.eval("getComputedStyle(document.querySelector('h1')).opacity"), "0");
  const first = await tab.shot();
  await wait(2000);
  assert.ok(!first.equals(await tab.shot()), "nothing moved in two seconds");
});

test("without WebGL the name is ordinary large text", async () => {
  await using tab = await plain.open("/", { width: 1280, height: 720 });
  await wait(500);
  assert.equal(await tab.eval(POND), false);
  await nameShows(tab);
  assert.deepEqual(tab.errors, []);
});

test("if the graphics context is lost, the name comes back as text", async () => {
  await using tab = await site.open("/", { width: 1280, height: 720 });
  await tab.until(POND);
  await tab.eval("document.querySelector('canvas.water').getContext('webgl').getExtension('WEBGL_lose_context').loseContext()");
  await tab.until(`!(${POND})`);
  await nameShows(tab);
});

test("nothing moves for a visitor who asked for less motion", async () => {
  await using tab = await site.open("/", { width: 1280, height: 720, reduced: true });
  await tab.until(POND);
  await wait(300);
  const first = await tab.shot();
  await wait(1000);
  assert.ok(first.equals(await tab.shot()));
});

test("away from Home, the water stops asking for frames", async () => {
  await using tab = await site.open("/career/", { width: 1280, height: 720 });
  await wait(500);
  await tab.eval("window.frames_ = 0; const ask = window.requestAnimationFrame; window.requestAnimationFrame = (f) => { window.frames_++; return ask(f); }; 0");
  await wait(500);
  assert.equal(await tab.eval("window.frames_"), 0);
});

test("switching the theme recolours the pond", async () => {
  await using tab = await site.open("/", { width: 1280, height: 720, reduced: true });
  await tab.until(POND);
  await wait(300);
  const night = await tab.shot();
  await tab.eval("document.querySelector('.toggle').click()");
  await wait(500);
  assert.ok(!night.equals(await tab.shot()));
  // The corner is open water, so it holds the page's own ground.
  assert.equal(await tab.eval("getComputedStyle(document.documentElement).backgroundColor"), "rgb(185, 220, 203)");
});

test("a phone's address bar sliding away keeps the koi, and a turned phone gets new ones", async () => {
  await using tab = await site.open("/", { width: 390, height: 844, reduced: true });
  const size = (width: number, height: number) => tab.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: true });
  // A strip of water between the header and the name, with koi in it.
  const strip = async () => { await wait(300); return (await tab.send("Page.captureScreenshot", { clip: { x: 0, y: 60, width: 390, height: 40, scale: 1 } })).data; };
  await tab.until(POND);
  const first = await strip();
  await size(390, 784);
  assert.equal(await strip(), first);
  await size(390, 1100);
  assert.notEqual(await strip(), first);
});
