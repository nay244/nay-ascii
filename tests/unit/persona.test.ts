import assert from "node:assert/strict";
import test from "node:test";
import { arrive as arriveAt, GATE_SCRIPT } from "../../src/lib/gate.ts";
import { projMatrix, viewMatrix } from "../../src/lib/scene/gl.ts";
import { garden, GROUPS } from "../../src/lib/scene/garden.ts";
import { LEAF } from "../../src/lib/scene/leaf.ts";
import { SHADE, STONE, STRIDE } from "../../src/lib/scene/mesh.ts";
import { ABOVE, HOME, LOOKS, PLACES } from "../../src/lib/scene/shots.ts";
import { between, settle } from "../../src/lib/scene/stage.ts";

test("the camera moves from one shot to the other exactly", () => {
  const blog = { ...HOME, ...LOOKS.blog };
  assert.deepEqual(between(HOME, blog, 0).eye, [...HOME.eye]);
  between(HOME, blog, 1).eye.forEach((v, i) => assert.ok(Math.abs(v - blog.eye[i]) < 1e-9));
  assert.equal(settle(0), 0);
  assert.equal(settle(1), 1);
});

test("a camera sees what it looks at in the middle of the screen, moved by the shot's shift", () => {
  for (const [name, shot] of Object.entries({ above: ABOVE, ...PLACES, ...Object.fromEntries(Object.entries(LOOKS).map(([name, look]) => [`leaning to ${name}`, { ...HOME, ...look }])) })) {
    const v = viewMatrix(shot), p = projMatrix(shot.fov, 1.6, shot.shift as [number, number]);
    const [x, y, z] = [0, 1, 2].map((r) => v[r] * shot.at[0] + v[4 + r] * shot.at[1] + v[8 + r] * shot.at[2] + v[12 + r]);
    assert.ok(z < 0, `${name} is behind the camera`);
    assert.ok(Math.abs((p[0] * x + p[8] * z) / -z - shot.shift[0]) < 1e-4, name);
    assert.ok(Math.abs((p[5] * y + p[9] * z) / -z - shot.shift[1]) < 1e-4, name);
  }
});

test("the garden is whole triangles of real numbers, each of a known material, the same every time", () => {
  const { data } = garden();
  assert.equal(data.length % (STRIDE * 3), 0);
  assert.ok(data.every(Number.isFinite));
  for (let i = STRIDE - 1; i < data.length; i += STRIDE) assert.ok(Number.isInteger(data[i]) && data[i] >= 0 && data[i] <= SHADE, String(data[i]));
  assert.deepEqual(garden().data, data);
});

test("each group of stones stands inside the patch the sand is raked round", () => {
  const { data } = garden();
  for (const [x, z, w, d] of GROUPS) {
    let feet = 0;
    for (let i = 0; i < data.length; i += STRIDE) {
      if (data[i + 6] !== STONE || data[i + 1] !== 0 || Math.abs(data[i] - x) > w * 1.3 || Math.abs(data[i + 2] - z) > d * 1.3) continue;
      feet++;
      assert.ok(Math.hypot((data[i] - x) / w, (data[i + 2] - z) / d) < 1.15, `a stone at ${data[i].toFixed(2)}, ${data[i + 2].toFixed(2)} stands on the rings`);
    }
    assert.ok(feet > 0, `no stones at ${x}, ${z}`);
  }
});

test("a maple leaf is the same on both sides, and its outline never crosses itself", () => {
  for (const [x, y] of LEAF) assert.ok(LEAF.some(([a, b]) => a === -x && b === y) || x === 0);
  const crossings = LEAF.reduce((n, a, i) => {
    const b = LEAF[(i + 1) % LEAF.length], side = (p: readonly [number, number], q: readonly [number, number], r: readonly [number, number]) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
    return n + LEAF.filter((c, j) => { const e = LEAF[(j + 1) % LEAF.length]; return Math.abs(i - j) > 1 && Math.abs(i - j) < LEAF.length - 1 && side(a, b, c) * side(a, b, e) < 0 && side(c, e, a) * side(c, e, b) < 0; }).length;
  }, 0);
  assert.equal(crossings, 0);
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
