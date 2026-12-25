import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import { mountArt } from "../../src/lib/dots/dotart.ts";
import type { Art } from "../../src/lib/dots/dotart.ts";
import { SHAPES, shapeInfo } from "../../src/lib/dots/shapes.ts";
import { fakeCanvas, fakeStage, installFakeDom } from "./fake-dom.ts";

// Whatever a test creates is destroyed afterwards, so one failing test can't leave a loop running under the next.
const live: Art[] = [];
const track = <T extends Art>(engine: T): T => { live.push(engine); return engine; };
afterEach(() => { for (const engine of live.splice(0)) engine.destroy(); });

const BROWSER_GLOBALS = ["window", "document", "matchMedia", "requestAnimationFrame", "ResizeObserver", "IntersectionObserver"];

test("importing the engines touches no browser API", async () => {
  // This runs before any test installs the fake DOM, so a module that reached for a browser API at load would throw here.
  for (const name of BROWSER_GLOBALS) assert.equal(name in globalThis, false, `${name} should not exist yet`);
  // The query string makes Node evaluate each module again instead of reusing the copy imported above.
  for (const name of ["dotart", "shapes"]) await import(`../../src/lib/dots/${name}.ts?again`);
});

test("destroying a drawing mid-ripple cancels its frame", () => {
  const dom = installFakeDom(), canvas = fakeCanvas(300, 200), trigger = fakeStage(300, 200);
  const art = track(mountArt(canvas, "japan-route", trigger, "dark"));
  art.ripple(100, 100);
  assert.equal(dom.frames.size, 1);
  art.destroy();
  assert.equal(dom.frames.size, 0);
  art.ripple(100, 100);
  art.rippleAt(50, 40);
  assert.equal(dom.frames.size, 0, "a ripple asked for after destroy does nothing");
  assert.ok(dom.observers.every((o) => o.disconnected));
  assert.equal(trigger.listenerCount, 0);
});

test("a drawing ripples from a point in its own box, and not when motion is reduced", () => {
  const dom = installFakeDom();
  const art = track(mountArt(fakeCanvas(300, 234), "japan-route", fakeStage(300, 234), "dark"));
  art.rippleAt(...shapeInfo("japan-route").points.Tokyo);
  assert.equal(dom.frames.size, 1);
  art.destroy();

  const still = installFakeDom({ reducedMotion: true });
  const calm = track(mountArt(fakeCanvas(300, 234), "japan-route", fakeStage(300, 234), "dark"));
  calm.ripple(10, 10);
  assert.equal(still.frames.size, 0);
});

test("a drawing adds no elements to the page and redraws in the other palette", () => {
  installFakeDom();
  const canvas = fakeCanvas(300, 234), ctx = canvas.ctx;
  const art = track(mountArt(canvas, "japan-route", fakeStage(300, 234), "dark"));
  assert.equal(canvas.parentElement.appended, 0, "labels are rendered by the page, not by the engine");
  assert.ok(ctx.fills > 0);
  const dark = new Set(ctx.fillStyles);
  ctx.fillStyles.length = 0;
  art.setTheme("light");
  const light = new Set(ctx.fillStyles);
  assert.ok(light.size > 0);
  assert.deepEqual([...light].filter((c) => dark.has(c)), [], "no colour is shared between the two palettes");
});

test("a drawing caps the device pixel ratio at 2", () => {
  installFakeDom();
  (globalThis as { devicePixelRatio: number }).devicePixelRatio = 3;
  const canvas = fakeCanvas(300, 234);
  track(mountArt(canvas, "japan-route", fakeStage(300, 234), "dark"));
  assert.equal(canvas.width, 600);
  assert.equal(canvas.height, 468);
});

test("the Japan route is the one shape left", () => assert.deepEqual(Object.keys(SHAPES), ["japan-route"]));

test("japan-route labels name their stop", () => {
  const { labels, points } = shapeInfo("japan-route");
  const hakone = labels.find((l) => l[2] === "Hakone");
  assert.equal(hakone?.[4], "Hakone");
  // Every label but the two unplanned "?" stops names a point the page can ripple from.
  const named = labels.filter((l) => l[2] !== "?");
  assert.equal(named.length, 7);
  for (const [, , text, , stop] of named) {
    assert.equal(stop, text);
    assert.ok(points[stop as string], `${text} should be a stop on the map`);
  }
  assert.deepEqual(labels.filter((l) => l[2] === "?").map((l) => l[4]), [undefined, undefined]);
});
