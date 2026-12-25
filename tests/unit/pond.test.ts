import assert from "node:assert/strict";
import test from "node:test";
import { createPond } from "../../src/lib/pond/pond.ts";

test("koi stay out of the words", () => {
  // A 1280×800 window and a phone, with the row where the words start.
  for (const [cols, rows, top] of [[214, 134, 90], [98, 211, 110]]) {
    const pond = createPond(cols, rows), calm = [{ x: 5, y: top, w: cols - 10, h: rows - top }];
    let lowest = 0;
    for (let i = 0; i < 60 * 600; i++) { pond.step(1 / 60, calm); for (const [, y] of pond.heads()) lowest = Math.max(lowest, y); }
    assert.ok(lowest < top, `${cols} columns: a head reached ${lowest}`);
  }
});

test("koi stay in the pond", () => {
  const pond = createPond(214, 134);
  for (let i = 0; i < 60 * 300; i++) {
    pond.step(1 / 60, [{ x: 10, y: 90, w: 95, h: 44 }]);
    for (const [x, y] of pond.heads()) assert.ok(x > -20 && x < 234 && y > -20, `a head at ${x}, ${y}`);
  }
});

test("fed koi come to the food", () => {
  const pond = createPond(214, 134), near = () => Math.min(...pond.heads().map(([x, y]) => Math.hypot(x - 100, y - 40)));
  pond.feed(100, 40);
  for (let i = 0; i < 60 * 4; i++) pond.step(1 / 60, []);
  assert.ok(near() < 12);
});

test("a small screen gets fewer koi", () => {
  assert.equal(createPond(214, 134).heads().length, 6);
  assert.equal(createPond(98, 211).heads().length, 4);
});

test("importing the pond touches no browser API", () => import("../../src/lib/pond/stage.ts"));
