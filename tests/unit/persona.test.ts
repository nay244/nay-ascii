import assert from "node:assert/strict";
import test from "node:test";
import { arrive as arriveAt, GATE_SCRIPT } from "../../src/lib/gate.ts";
import { projMatrix, viewMatrix } from "../../src/lib/scene/gl.ts";
import { STRIDE } from "../../src/lib/scene/mesh.ts";
import { DOOR, HOME, LOOKS } from "../../src/lib/scene/shots.ts";
import { between, settle } from "../../src/lib/scene/stage.ts";
import { room, SERVERS } from "../../src/lib/scene/room.ts";

test("the camera moves from one shot to the other exactly", () => {
  const blog = { ...HOME, ...LOOKS.blog };
  assert.deepEqual(between(HOME, blog, 0).eye, [...HOME.eye]);
  between(HOME, blog, 1).eye.forEach((v, i) => assert.ok(Math.abs(v - blog.eye[i]) < 1e-9));
  assert.equal(settle(0), 0);
  assert.equal(settle(1), 1);
});

test("a camera sees what it looks at in the middle of the screen, moved by the shot's shift", () => {
  for (const [name, shot] of Object.entries({ door: DOOR, home: HOME, ...Object.fromEntries(Object.entries(LOOKS).map(([name, look]) => [name, { ...HOME, ...look }])) })) {
    const v = viewMatrix(shot), p = projMatrix(shot.fov, 1.6, shot.shift as [number, number]);
    const [x, y, z] = [0, 1, 2].map((r) => v[r] * shot.at[0] + v[4 + r] * shot.at[1] + v[8 + r] * shot.at[2] + v[12 + r]);
    assert.ok(z < 0, `${name} is behind the camera`);
    assert.ok(Math.abs((p[0] * x + p[8] * z) / -z - shot.shift[0]) < 1e-4, name);
    assert.ok(Math.abs((p[5] * y + p[9] * z) / -z - shot.shift[1]) < 1e-4, name);
  }
});

test("the scene is whole triangles of real numbers, the same every time", () => {
  const { data } = room();
  assert.equal(data.length % (STRIDE * 3), 0);
  assert.ok(data.every(Number.isFinite));
  assert.deepEqual(room().data, data);
});

test("every picture on a screen has come on by the end of the entrance, and one shows a square for each server moved", () => {
  const { data } = room(), parts = new Set<number>();
  for (let i = 7; i < data.length; i += STRIDE) parts.add(data[i]);
  assert.ok(parts.size > 20);
  for (const part of parts) assert.ok(part === 0 || part === 1 || (part >= 2 && part <= 3), String(part));
  assert.equal(SERVERS, 213);
});

// Runs the script the way a page's <head> does, with a pretend page and storage.
function arrive(stored: Record<string, string> | null) {
  const root = { dataset: {} as Record<string, string> };
  const storage = { getItem: (k: string) => { if (!stored) throw new Error("blocked"); return stored[k] ?? null; }, removeItem: (k: string) => { delete stored![k]; } };
  new Function("document", "sessionStorage", "setTimeout", GATE_SCRIPT)({ documentElement: root }, storage, () => {});
  return root.dataset;
}

test("a page starts behind the gate only when the last one shut it, and only once", () => {
  const stored = { gate: "home" };
  assert.deepEqual(arrive(stored), { gate: "shut-now", sign: "home" });
  assert.deepEqual(arrive(stored), {});
  assert.deepEqual(arrive(null), {});
});

test("a page that has just come up opens the gate it arrived behind, but not one a quick visitor has shut on the way out", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const dataset: Record<string, string> = {}, had = Object.getOwnPropertyDescriptor(globalThis, "document");
  Object.defineProperty(globalThis, "document", { value: { documentElement: { dataset } }, configurable: true });
  try {
    for (const [before, after] of [["shut-now", "opening"], ["shut", "shut"]]) {
      dataset.gate = before;
      arriveAt();
      assert.equal(dataset.gate, after);
    }
  } finally {
    if (had) Object.defineProperty(globalThis, "document", had); else delete (globalThis as { document?: unknown }).document;
  }
});
