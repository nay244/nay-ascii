import assert from "node:assert/strict";
import test, { after, before } from "node:test";
import { openSite } from "./chrome.ts";

let site: Awaited<ReturnType<typeof openSite>>;
before(async () => { site = await openSite(); });
after(() => site.close());

const VIEW = { width: 1280, height: 800 };
const clear = "!document.documentElement.dataset.gate && getComputedStyle(document.querySelector('.gate')).visibility === 'hidden'";
// Next marks its place in the browser's history last of all as a page wakes, and that cancels any move already under way.
const awake = "history.state?.__NA";
// On a page, awake, with nothing in front of it.
const at = (path: string) => `document.readyState === 'complete' && location.pathname + location.search === '${path}' && ${awake} && ${clear}`;
const clickMe = "[...document.links].find((a) => a.textContent === 'Click me')";

test("Click me shuts the gate and opens it on the Persona Home, and Change back returns to the pond", async () => {
  await using tab = await site.open("/", VIEW);
  await tab.until(`${awake} && document.documentElement.dataset.pond !== undefined`);
  assert.equal(await tab.eval(`${clickMe}.click(), document.documentElement.dataset.gate`), "shut");
  await tab.until(at("/persona/"));
  await tab.until("document.querySelector('.scene').dataset.ready !== undefined");
  assert.equal(await tab.eval("document.querySelectorAll('.water, .toggle').length"), 0);
  await tab.eval("[...document.links].find((a) => a.textContent.includes('Change back')).click()");
  await tab.until(at("/"));
  await tab.until("document.documentElement.dataset.pond !== undefined");
  assert.equal(await tab.eval("document.querySelectorAll('.scene').length"), 0);
  assert.deepEqual(tab.errors, []);
});

const named = (words: string) => `[...document.links].find((a) => a.textContent.includes('${words}'))`;

test("the menu leads through one garden to each page, and its pick follows the keyboard's focus", async () => {
  // One at a time: the scene is heavy work without a graphics card.
  for (const [name, path] of [["Projects", "/persona/projects/"], ["Blog", "/persona/blog/"], ["Career", "/persona/career/"]]) {
    await using tab = await site.open("/persona/", VIEW);
    await tab.until(`${awake} && document.querySelector('.scene').dataset.ready !== undefined`);
    await tab.eval(`document.querySelector('.scene').seen = true, [...document.querySelectorAll('.menu a')].find((a) => a.textContent === '${name}').focus()`);
    await tab.until(`document.querySelector('.menu a.on').textContent === '${name}'`);
    await tab.eval("document.activeElement.click()");
    await tab.until(`location.pathname === '${path}' && document.querySelector('h1').textContent === '${name}'`);
    assert.equal(await tab.eval("document.querySelector('.scene').seen && !document.documentElement.dataset.gate"), true, path);
    assert.equal(await tab.eval("document.querySelector('header [aria-current]').textContent"), name);
    await tab.eval("history.back()");
    await tab.until("location.pathname === '/persona/' && document.querySelector('h1').textContent === 'Nay Naing'");
    assert.deepEqual(tab.errors, []);
  }
});

test("Change back, and a link to a write-up, go through the gate to the main look", async () => {
  for (const [from, words, to] of [["/persona/projects/", "Change back", "/projects/"], ["/persona/blog/", "Change back", "/blog/"], ["/persona/career/", "Change back", "/career/"], ["/persona/projects/", "Read the write-up", "/projects/azure/"]]) {
    await using tab = await site.open(from, VIEW);
    await tab.until(awake);
    assert.equal(await tab.eval(`${named(words)}.click(), document.documentElement.dataset.gate`), "shut", from);
    await tab.until(at(to));
    assert.equal(await tab.eval("document.querySelectorAll('header .toggle').length"), 1, to);
  }
});

test("the garden's project tabs and note lists open, and the address remembers them", async () => {
  await using tab = await site.open("/persona/projects/", VIEW);
  const shown = "[...document.querySelectorAll('.entry')].filter((e) => e.checkVisibility()).map((e) => e.querySelector('h2').textContent).join()";
  assert.match(await tab.eval(shown), /^Azure Firewall Migration,/);
  await tab.eval("document.querySelector('#tab-personal').click()");
  await tab.until("location.search === '?kind=personal' && !document.querySelector('#panel-personal').hidden");
  assert.equal(await tab.eval(shown), "Calcie,TechConcepts");
  await using blog = await site.open("/persona/blog/?open=wgu", VIEW);
  await blog.until("document.querySelectorAll('details[open]').length === 1");
  assert.equal(await blog.eval("document.querySelectorAll('details[open] li').length"), 11);
  assert.deepEqual([...tab.errors, ...blog.errors], []);
});

test("on a laptop the garden's Career fits one screen, and its words stay on their cards", async () => {
  await Promise.all([[1920, 960], [1680, 920], [1440, 900], [1512, 860], [1366, 768], [1280, 720], [1280, 620]].map(async ([width, height]) => {
    await using tab = await site.open("/persona/career/", { width, height, reduced: true });
    await tab.eval("document.fonts.ready.then(() => 1)");
    assert.ok((await tab.eval<number>("document.documentElement.scrollHeight")) <= height, `${width}×${height}`);
    const spare = await tab.eval<number[]>("['.jobs', '.more'].map((card) => document.querySelector(card).getBoundingClientRect().bottom - Math.max(...[...document.querySelectorAll(`${card} :is(li, p)`)].map((e) => e.getBoundingClientRect().bottom)))");
    assert.ok(spare.every((gap) => gap >= 8), `${width}×${height}: ${spare}`);
  }));
});

test("the browser's own Back never lands on a shut gate", async () => {
  await using tab = await site.open("/", VIEW);
  await tab.until(awake);
  await tab.eval(`${clickMe}.click()`);
  await tab.until(at("/persona/"));
  await tab.eval("setTimeout(() => history.back())");
  // Back restores Next's mark before the page is up, so wait for the pond itself.
  await tab.until(`${at("/")} && document.documentElement.dataset.pond !== undefined`);
  await tab.eval("setTimeout(() => history.forward())");
  await tab.until(at("/persona/"));
});

test("on a laptop the whole page fits one screen", async () => {
  await Promise.all([[1920, 960], [1680, 920], [1440, 900], [1512, 860], [1366, 768], [1280, 720], [1280, 620]].map(async ([width, height]) => {
    await using tab = await site.open("/persona/", { width, height, reduced: true });
    await tab.eval("document.fonts.ready.then(() => 1)");
    assert.ok((await tab.eval<number>("document.documentElement.scrollHeight")) <= height, `${width}×${height}`);
  }));
});

test("Calcie's phone never covers the words around it", async () => {
  for (const width of [320, 390, 480, 600, 819, 820, 1100, 1280]) {
    await using tab = await site.open("/persona/", { width, height: 800, reduced: true });
    await tab.eval("document.fonts.ready.then(() => 1)");
    assert.equal(await tab.eval(`(() => {
      const phone = document.querySelector('.now img').getBoundingClientRect(), words = document.createRange();
      return [...document.querySelectorAll('blockquote p, blockquote footer, .role')].filter((el) => {
        words.selectNodeContents(el);
        return [...words.getClientRects()].some((line) => line.right > phone.left && line.left < phone.right && line.bottom > phone.top && line.top < phone.bottom);
      }).length;
    })()`), 0, `${width} wide`);
  }
});

test("with reduced motion the page just changes, and holds still", async () => {
  await using tab = await site.open("/", { ...VIEW, reduced: true });
  await tab.until(awake);
  assert.equal(await tab.eval(`${clickMe}.click(), document.documentElement.dataset.gate ?? 'none'`), "none");
  await tab.until(at("/persona/"));
  assert.equal(await tab.eval("document.getAnimations().length"), 0);
  await tab.eval("document.querySelector('.menu a').click()");
  await tab.until("document.querySelector('h1').textContent === 'Projects'");
  assert.equal(await tab.eval("document.getAnimations().length"), 0);
});

test("if the garden's graphics are lost, the page stands on plain Maple", async () => {
  await using tab = await site.open("/persona/", VIEW);
  await tab.until("document.querySelector('.scene').dataset.ready !== undefined");
  await tab.eval("document.querySelector('.scene').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()");
  await tab.until("document.querySelector('.scene').hidden");
  assert.equal(await tab.eval("getComputedStyle(document.documentElement).backgroundColor"), "rgb(193, 41, 4)");
  assert.ok(await tab.eval("document.querySelector('h1').checkVisibility()"));
  assert.deepEqual(tab.errors, []);
});

test("without JavaScript, or without 3D, both ways are still there to read and follow", async () => {
  await using home = await site.open("/", { ...VIEW, js: false });
  assert.ok(await home.eval(`${clickMe}.checkVisibility()`));
  await using persona = await site.open("/persona/", { ...VIEW, js: false });
  assert.ok(await persona.eval("[...document.links].filter((a) => a.checkVisibility()).length >= 7 && getComputedStyle(document.querySelector('.gate')).visibility === 'hidden'"));
  await using projects = await site.open("/persona/projects/", { ...VIEW, js: false });
  assert.equal(await projects.eval("[...document.querySelectorAll('.entry')].filter((e) => e.checkVisibility()).length"), 5);
});

for (const [width, height] of [[1920, 960], [1440, 900], [1512, 860], [1366, 768], [1280, 800], [1280, 620], [1101, 640], [1024, 768], [768, 1024], [844, 390], [390, 844], [390, 664], [320, 640]]) {
  test(`at ${width}×${height} nothing covers the name, and it fits`, async () => {
    await using tab = await site.open("/persona/", { width, height, reduced: true });
    assert.ok((await tab.eval<number>("document.documentElement.scrollWidth")) <= width);
    // Every Low Sun pixel of the name on its own has to stay that colour with the rest of the page over it.
    const only = (css: string) => tab.eval(`(() => { (window.probe ??= document.head.appendChild(document.createElement('style'))).textContent = ${JSON.stringify(css)}; return new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))); })()`);
    const all = (await tab.shot()).toString("base64");
    await only(".scene, header, .role, .menu, .out, .now, blockquote { visibility: hidden !important }");
    const name = (await tab.shot()).toString("base64");
    const [lit, covered] = await tab.eval<[number, number]>(`(async () => {
      const read = async (b64) => { const map = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64)).blob()), c = new OffscreenCanvas(map.width, map.height).getContext('2d'); c.drawImage(map, 0, 0); return c.getImageData(0, 0, map.width, map.height).data; };
      const [a, b] = await Promise.all([read('${name}'), read('${all}')]);
      let lit = 0, covered = 0;
      // Solid pixels of the name only: its soft edges blend a little differently over the scene.
      const sun = (d, i, off) => [253, 178, 71].every((v, c) => Math.abs(d[i + c] - v) <= off);
      for (let i = 0; i < a.length; i += 4) if (sun(a, i, 0)) { lit++; if (!sun(b, i, 5)) covered++; }
      return [lit, covered];
    })()`);
    assert.ok(lit > 1000, `only ${lit} pixels of the name`);
    assert.equal(covered, 0);
    assert.deepEqual(tab.errors, []);
  });
}
