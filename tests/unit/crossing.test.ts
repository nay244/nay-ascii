import assert from "node:assert/strict";
import test from "node:test";
import { drawCrossing, pageOpacity, type Dot } from "../../src/lib/pond/crossing.ts";

const COLS = 40, ROWS = 30;
const from: Dot[] = [[3, 4, 10, 20, 30, 255], [10, 4, 40, 50, 60, 200], [20, 22, 70, 80, 90, 255]];
const to: Dot[] = [[5, 6, 1, 2, 3, 255], [30, 12, 4, 5, 6, 255], [31, 12, 7, 8, 9, 128], [32, 12, 10, 11, 12, 255], [8, 28, 13, 14, 15, 255]];

function lit(at: number, a = from, b = to, lift = 0): Dot[] {
  const out = new Uint8ClampedArray(COLS * ROWS * 4), dots: Dot[] = [];
  drawCrossing(a, b, at, lift, COLS, ROWS, out);
  for (let i = 0; i < out.length; i += 4) if (out[i + 3]) dots.push([(i / 4) % COLS, Math.floor(i / 4 / COLS), out[i], out[i + 1], out[i + 2], out[i + 3]]);
  return dots;
}
const sorted = (dots: Dot[]) => [...dots].sort((a, b) => a[1] - b[1] || a[0] - b[0]);

test("it starts as one page's dots and ends as the next page's", () => {
  assert.deepEqual(lit(0), sorted(from));
  assert.deepEqual(lit(1), sorted(to));
  // The other way round, with fewer dots to land on than there were to leave.
  assert.deepEqual(lit(0, to, from), sorted(to));
  assert.deepEqual(lit(1, to, from), sorted(from));
});

test("the dots land by four fifths of the way, before the page itself has faded in", () => {
  assert.deepEqual(lit(.79), sorted(to));
  assert.notDeepEqual(lit(.4), sorted(to));
});

test("a page scrolled on the way moves where the dots land", () => {
  assert.deepEqual(lit(1, from, to, 2), sorted(to.map(([x, y, ...rest]): Dot => [x, y - 2, ...rest])));
});

test("dots outside the window are left out", () => {
  for (const at of [0, .3, 1]) assert.doesNotThrow(() => lit(at, [[-5, -5, 1, 1, 1, 255], ...from], [[COLS, ROWS, 1, 1, 1, 255], ...to]));
  assert.deepEqual(lit(0, [[-5, 2, 1, 1, 1, 255], ...from]), sorted(from));
});

test("with nothing to leave from or land on, nothing is drawn", () => {
  assert.deepEqual(lit(.5, [], to), []);
  assert.deepEqual(lit(.5, from, []), []);
});

test("the page stays clear until the dots have landed, then fades all the way in", () => {
  assert.equal(pageOpacity(0), 0);
  assert.equal(pageOpacity(.74), 0);
  assert.ok(pageOpacity(.87) > .3 && pageOpacity(.87) < .7);
  assert.equal(pageOpacity(1), 1);
});
