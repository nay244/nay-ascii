import type { Point } from "./mesh.ts";

// A Japanese maple leaf, tip up and about one unit from its heart to its longest tip: seven lobes, as [angle, length], with a stalk.
const LOBES: Point[] = [[0, 1], [0.84, 0.94], [1.62, 0.74], [2.42, 0.42]];

export const LEAF: Point[] = (() => {
  const at = (a: number, r: number): Point => [Math.sin(a) * r, Math.cos(a) * r], half: Point[] = [];
  LOBES.forEach(([a, r], i) => {
    if (i) half.push(at(a - 0.25, r * 0.6));
    half.push(at(a, r), at(a + 0.25, r * 0.6));
    const next = LOBES[i + 1];
    if (next) half.push(at((a + next[0]) / 2, 0.36));
  });
  half.push([0.035, -0.2], [0.03, -0.72]);
  return [...half, ...half.slice(1).reverse().map(([x, y]): Point => [-x, y])];
})();
