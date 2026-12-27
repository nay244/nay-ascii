import { DEEP, GO, INK, LAMP, Mesh, PAPER, type Point, type V3 } from "./mesh.ts";

// The operations room, in metres: a wall of screens at the back, rows of desks, and the nearest desk, which is Nay's.
// Its three monitors show the work itself. The room faces +z, toward the camera.

// The size of each wave of the Hyper-V move, near enough for a chart.
export const WAVES = [10, 60, 95, 40, 8];
export const SERVERS = WAVES.reduce((sum, wave) => sum + wave);
// Source to report, in the ServiceNow pipeline.
export const STAGES = 9;

// The pole the empty chair turns on.
export const CHAIR: V3 = [2.45, 0, -1.1];

// The same room every time: a small fixed-seed generator.
function dice(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const HUB: Point = [-1.6, 4.9];
const SPOKES: Point[] = [[-5.6, 6.9], [-3.6, 7.45], [0.5, 7.4], [2.7, 6.6], [3, 4.4], [1.5, 2.6], [-1.9, 2.4], [-4.7, 2.8], [-5.9, 4.7]];

function wall(m: Mesh, roll: () => number) {
  const back = -15, z = back + 0.12;
  m.box(-1, 4.6, back - 0.4, 27, 8.2, 0.6, INK).box(-1, 0.6, back, 27, 1.2, 1.2, DEEP).box(-1, 1.24, back + 0.1, 27, 0.08, 1.2, PAPER);
  for (const [x, y, w, h] of [[-1.6, 4.9, 10.5, 6.6], [-10.2, 6.6, 6, 3.2], [-10.2, 3.1, 6, 3.2], [7.2, 6.6, 6.4, 3.2], [7.2, 3.1, 6.4, 3.2]])
    m.box(x, y, back, w, h, 0.1, GO).box(x, y, back + 0.03, w - 0.22, h - 0.22, 0.1, INK);

  // A network: the middle comes on first, then each spoke in turn.
  m.part = 2.18;
  m.disc(HUB, z + 0.02, 0.85, LAMP, 0.58).disc(HUB, z + 0.02, 0.4, GO);
  SPOKES.forEach((end, i) => {
    m.part = 2.26 + i * 0.045;
    m.stroke(HUB, end, z, 0.12, i % 3 ? GO : PAPER);
    if (i % 2) m.stroke(end, SPOKES[(i + 1) % SPOKES.length], z, 0.07, GO);
    m.disc(end, z + 0.01, 0.42, INK).disc(end, z + 0.02, i % 3 ? 0.27 : 0.4, i % 3 ? GO : LAMP, i % 3 ? 0 : 0.2);
  });

  // Traffic, drawn left to right.
  const beat = [5.9, 6, 5.85, 6.1, 5.95, 7.7, 5.5, 6.05, 6.5, 6.1, 6.2];
  for (let i = 0; i < beat.length - 1; i++) {
    m.part = 2.3 + i * 0.03;
    m.stroke([-12.8 + i * 0.53, beat[i]], [-12.27 + i * 0.53, beat[i + 1]], z, 0.14, LAMP);
  }
  m.part = 2.5;
  for (let i = 0; i < 9; i++) { const h = 0.5 + roll() * 1.8; m.tile(-12.6 + i * 0.6, 1.75 + h / 2, z, 0.36, h, i === 6 ? LAMP : GO); }
  m.part = 2.42;
  for (let i = 0; i < 6; i++) { const w = 2 + roll() * 2.4, mat = i === 2 ? LAMP : GO; m.tile(4.7, 7.7 - i * 0.44, z, 0.24, 0.24, mat).tile(5.1 + w / 2, 7.7 - i * 0.44, z, w, 0.16, mat); }
  m.part = 2.6;
  for (let i = 0; i < 28; i++) if (roll() < 0.8) m.tile(4.6 + (i % 7) * 0.86, 4.1 - Math.floor(i / 7) * 0.68, z, 0.66, 0.5, [LAMP, GO, GO, DEEP][Math.floor(roll() * 4)]);
  m.part = 0;
}

const WIDE = 1.42, HIGH = 0.92;

// A monitor on its stand. Its picture comes on `when` (0 to 1) of the way through the entrance.
function monitor(ground: number, when: number, picture?: (m: Mesh, z: number) => void) {
  const m = new Mesh();
  m.box(0, 0, 0, WIDE, HIGH, 0.09, INK).box(0, -HIGH * 0.72, -0.1, 0.16, HIGH * 0.5, 0.12, INK).box(0, -HIGH * 0.95, 0, 0.6, 0.06, 0.4, INK);
  m.part = 2 + when;
  m.tile(0, 0, 0.06, WIDE - 0.1, HIGH - 0.1, ground);
  picture?.(m, 0.075);
  return m;
}

function desk(m: Mesh, x: number, z: number, size: number, screens: Mesh[]) {
  const d = new Mesh();
  d.box(0, 1.05, 0, 4.6, 0.14, 1.5, PAPER).box(0, 0.5, -0.6, 4.5, 1, 0.1, INK);
  for (const s of [-1, 1]) d.box(s * 2.15, 0.5, 0, 0.14, 1, 1.4, INK);
  screens.forEach((screen, i) => d.put(screen, [(i - 1) * 1.4, 1.85, -0.25 + Math.abs(i - 1) * 0.18], (1 - i) * 0.42));
  // A keyboard and a mouse.
  d.box(-0.1, 1.15, 0.42, 1.3, 0.05, 0.36, INK).box(0.85, 1.15, 0.45, 0.14, 0.06, 0.22, INK);
  m.put(d, [x, 0, z], 0, size);
}

// A bar for each wave of servers moved.
const waves = (m: Mesh, z: number) => WAVES.forEach((wave, i) => { const w = (wave / 95) * 0.92; m.tile(-0.56, 0.28 - i * 0.14, z, 0.09, 0.085, LAMP).tile(-0.44 + w / 2, 0.28 - i * 0.14, z, w, 0.085, i === 2 ? LAMP : GO); });

// A square for each server.
function servers(m: Mesh, z: number) {
  const across = 19;
  for (let i = 0; i < SERVERS; i++) m.tile(-0.594 + (i % across) * 0.066, 0.352 - Math.floor(i / across) * 0.064, z, 0.044, 0.042, INK);
}

// A stop for each stage, along a line that doubles back on itself.
function stages(m: Mesh, z: number) {
  const at = (i: number): Point => { const row = Math.floor(i / 3), step = i % 3; return [(row % 2 ? 1 - step : step - 1) * 0.4 - 0.08, 0.28 - row * 0.21]; };
  for (let i = 0; i < STAGES - 1; i++) m.stroke(at(i), at(i + 1), z, 0.035, GO);
  for (let i = 0; i < STAGES; i++) m.disc(at(i), z + 0.01, 0.075, i === STAGES - 1 ? LAMP : GO);
}

// A koi in a bowl, on loan from the pond on the other Home.
function bowl() {
  const m = new Mesh();
  m.turned(0, 0, [[0.2, 0], [0.34, 0.08], [0.42, 0.24], [0.4, 0.4], [0.3, 0.56], [0.25, 0.6], [0.29, 0.64]], [GO, GO, GO, PAPER, PAPER, INK]);
  // Drawn just outside the glass, on the side that faces the camera.
  const z = 0.44, y = 0.25;
  m.face([[-0.2, y, z], [-0.08, y - 0.07, z], [0.09, y - 0.03, z], [0.09, y + 0.04, z], [-0.06, y + 0.08, z]], INK);
  m.face([[0.07, y, z], [0.21, y - 0.09, z], [0.17, y + 0.01, z], [0.22, y + 0.1, z]], INK);
  m.face([[-0.02, y - 0.052, z + 0.005], [0.04, y - 0.04, z + 0.005], [0.04, y + 0.05, z + 0.005], [-0.04, y + 0.07, z + 0.005]], LAMP);
  m.disc([-0.14, y + 0.012], z + 0.005, 0.017, LAMP);
  return m;
}

function chair() {
  const m = new Mesh();
  m.part = 1;
  m.box(0, 1.05, 0, 1.15, 0.2, 1.1, INK).box(0, 1.96, 0.5, 1.1, 1.42, 0.18, INK).box(0, 2.9, 0.52, 0.66, 0.34, 0.16, INK).box(0, 0.6, 0, 0.14, 0.8, 0.14, INK);
  for (const y of [1.6, 1.85, 2.1, 2.35]) m.box(0, y, 0.6, 0.8, 0.1, 0.05, GO);
  for (const s of [-1, 1]) m.box(s * 0.66, 1.5, 0.05, 0.14, 0.1, 0.8, INK).box(s * 0.66, 1.28, 0.25, 0.08, 0.4, 0.1, INK);
  for (let i = 0; i < 5; i++) m.box(Math.cos(i * 1.2566) * 0.35, 0.16, Math.sin(i * 1.2566) * 0.35, 0.5, 0.1, 0.5, INK);
  return m;
}

export function room(): Mesh {
  const m = new Mesh(), roll = dice(88);
  m.box(0, -0.5, -20, 80, 1, 90, DEEP);
  // Joints in the raised floor.
  for (let z = 6; z > -14; z -= 2.4) m.box(0, 0.005, z, 80, 0.02, 0.05, INK);
  for (const x of [-15.5, 15]) m.box(x, 5, -8, 1, 14, 1, INK).box(x, 5, -15, 1, 14, 1, INK);
  wall(m, roll);

  for (const [z, xs] of [[-10.5, [-9.6, -4.2, 1.2, 6.6]], [-6.6, [-7, -1.4, 4.4]]] as const)
    for (const x of xs) desk(m, x, z, 1, [DEEP, GO, DEEP].map((mat) => monitor(mat, 0.1 + roll() * 0.6)));

  desk(m, -0.9, -1.4, 1.25, [monitor(DEEP, 0.62, waves), monitor(GO, 0.72, servers), monitor(DEEP, 0.82, stages)]);
  m.put(bowl(), [1.5, 1.4, -0.85], 0.3, 1.05);
  m.turned(-3.45, -0.95, [[0.13, 1.4], [0.13, 1.72], [0, 1.72]], [PAPER, INK]);
  // Turned a little, as if someone had just got up.
  return m.put(chair(), CHAIR, 0.75, 0.86);
}
