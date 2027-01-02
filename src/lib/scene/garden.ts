import { LEAF } from "./leaf.ts";
import { BARK, CLAY, HILL, LEAVES, MAPLE, Mesh, SAND, STONE, SUN, type Point, type V3 } from "./mesh.ts";

// A dry garden at sundown, in metres: raked sand with stones in it, a lantern, and a clay wall with the sun going down behind.
// It faces +z, toward the camera.

// Each group of stones, as the middle and the half-widths of the patch it stands in. The sand is raked in rings round each.
export const GROUPS = [[-3.4, -3.2, 2.5, 1.5], [3.6, -7.6, 1.5, 1], [-10.5, -8.6, 1.7, 1.2]] as const;
// The middle of the sun. Its rays spread from here too.
export const SUNSET: V3 = [-6, 17, -290];

// The same garden every time: a small fixed-seed generator.
function dice(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// A rough stone: rings of corners pushed in and out, closed with a flat top.
function stone(m: Mesh, [x, z]: Point, [w, h, d]: V3, seed: number) {
  const roll = dice(seed), N = 8, tip = [(roll() - 0.5) * 0.4, (roll() - 0.5) * 0.3];
  const rings = [[0, 1], [0.4, 1.02], [0.78, 0.74], [1, 0.34]].map(([up, r]) => Array.from({ length: N }, (_, i): V3 => {
    const a = (i / N) * 6.2832, k = r * (0.82 + roll() * 0.36);
    return [x + (Math.sin(a) * k + tip[0] * up) * w, up ? h * (up + (roll() - 0.5) * 0.14) : 0, z + (Math.cos(a) * k + tip[1] * up) * d];
  }));
  for (let s = 0; s < 3; s++) for (let i = 0; i < N; i++) {
    const j = (i + 1) % N, [a, b, c, e] = [rings[s][i], rings[s][j], rings[s + 1][j], rings[s + 1][i]];
    m.face([a, b, c], STONE).face([a, c, e], STONE);
  }
  const top = rings[3];
  for (let i = 1; i < N - 1; i++) m.face([top[0], top[i], top[i + 1]], STONE);
}

function lantern(x: number, z: number, size: number, turn: number) {
  const m = new Mesh(), at = (side: Point[]) => side.map(([r, y]): Point => [r * size, y * size]);
  m.stack(x, z, 6, turn, at([[0.62, 0], [0.62, 0.16], [0.44, 0.26], [0.2, 0.34], [0.17, 1.5], [0.3, 1.62], [0.56, 1.78], [0.56, 1.92], [0.36, 1.92]]), Array(8).fill(STONE));
  // The firebox, with its light showing between the posts.
  m.stack(x, z, 6, turn, at([[0.36, 1.92], [0.36, 2.02], [0.36, 2.4], [0.36, 2.5]]), [STONE, SUN, STONE]);
  m.stack(x, z, 6, turn, at([[0.36, 2.5], [0.86, 2.5], [0.9, 2.62], [0.5, 2.82], [0.16, 3.02], [0.16, 3.1], [0.22, 3.22], [0.14, 3.38], [0, 3.52]]), Array(8).fill(STONE));
  for (let i = 0; i < 6; i++) { const a = turn + (i / 6) * 6.2832; m.box(x + Math.sin(a) * 0.35 * size, 2.21 * size, z + Math.cos(a) * 0.35 * size, 0.09 * size, 0.42 * size, 0.09 * size, BARK); }
  return m;
}

// A clay wall under a tiled roof, with the pale lines of a temple's, running across the view at `z`.
function wall(m: Mesh, z: number) {
  const along = (y: number, front: number, h: number, d: number, mat: number) => m.box(0, y, z + front, 80, h, d, mat);
  along(1.5, 0, 2.4, 0.7, CLAY);
  along(0.18, 0, 0.5, 1, STONE);
  for (const y of [1.15, 1.65, 2.15]) along(y, 0.37, 0.07, 0.04, SUN);
  // The eaves, a row of tile ends under them, and the ridge.
  along(3.05, 0, 0.44, 1.7, BARK);
  for (let x = -39.7; x < 40; x += 0.62) m.box(x, 2.93, z + 0.87, 0.24, 0.2, 0.06, CLAY);
  along(3.42, 0, 0.3, 1, BARK);
  along(3.66, 0, 0.18, 0.4, SUN);
}

// A maple in its autumn colour.
function maple(x: number, z: number, size: number) {
  const m = new Mesh(), p = (a: number, b: number, c: number): V3 => [x + a * size, b * size, z + c * size];
  m.branch([[p(0, 0, 0), 0.32 * size], [p(0.15, 1.6, 0), 0.24 * size], [p(-0.2, 2.8, 0), 0.17 * size], [p(0.1, 4.2, 0), 0.08 * size]], BARK);
  m.branch([[p(0.05, 2.1, 0), 0.15 * size], [p(1.2, 3.2, 0.1), 0.1 * size], [p(2.2, 3.7, 0.1), 0.05 * size]], BARK);
  m.branch([[p(-0.1, 2.5, 0), 0.13 * size], [p(-1.3, 3.3, 0), 0.09 * size], [p(-2.3, 3.6, 0), 0.05 * size]], BARK);
  for (const [a, b, c, w, h] of [[0, 4.9, -0.4, 1.7, 0.95], [-1.5, 4.25, -0.1, 1.35, 0.8], [1.6, 4.35, -0.1, 1.4, 0.8], [-2.6, 3.6, 0.3, 1.05, 0.58], [2.7, 3.65, 0.3, 1.1, 0.6], [0.35, 3.85, 0.7, 1.2, 0.62]] as const)
    m.clump(p(a, b, c), [w * size, h * size, w * 0.8 * size], LEAVES);
  return m;
}

// A fallen maple leaf, lying on the sand.
function fallen(m: Mesh, x: number, z: number, size: number, turn: number, mat: number) {
  const c = Math.cos(turn) * size, s = Math.sin(turn) * size, at = ([a, b]: Point): V3 => [x + a * c - b * s, 0.04, z - b * c - a * s];
  LEAF.forEach((p, i) => m.face([[x, 0.04, z], at(LEAF[(i + 1) % LEAF.length]), at(p)], mat, [0, 1, 0]));
}

export function garden(): Mesh {
  const m = new Mesh(), roll = dice(31);
  m.face([[-60, 0, 14], [60, 0, 14], [60, 0, -60], [-60, 0, -60]], SAND);

  m.disc(...SUNSET, 37, SUN);
  // Two bars of cloud across the sun, and hills far off.
  for (const [x, y, w, h] of [[-28, 30, 40, 2.6], [14, 21, 52, 3.4]]) m.box(x, y, SUNSET[2] + 6, w, h, 0.1, MAPLE);
  for (const [x, w, h] of [[-150, 150, 50], [-82, 90, 27], [84, 130, 40], [170, 150, 58]]) m.face([[x - w / 2, 0, -230], [x + w / 2, 0, -230], [x + w * 0.1, h, -230], [x - w * 0.06, h * 0.9, -230]], HILL, [0, 0, 1]);

  wall(m, -13);
  m.stand(maple(10, -16.5, 1.55));

  const stones = new Mesh();
  const [[ax, az], [bx, bz], [cx, cz]] = GROUPS;
  stone(stones, [ax - 0.5, az - 0.2], [1.05, 2.5, 0.8], 5);
  stone(stones, [ax + 0.95, az + 0.25], [0.85, 1.15, 0.7], 12);
  stone(stones, [ax - 1.6, az + 0.5], [0.62, 0.6, 0.5], 21);
  stone(stones, [bx, bz], [1, 0.85, 0.65], 33);
  stone(stones, [cx, cz], [1, 1.5, 0.75], 47);
  m.stand(stones);
  m.stand(lantern(-0.5, -6.6, 1.22, 0.25));

  for (let i = 0; i < 30; i++) fallen(m, -4 + roll() * 13, -11 + roll() * 15, 0.24 + roll() * 0.14, roll() * 6, [SUN, BARK, CLAY][i % 3]);
  return m;
}
