import { DEEP, GO, INK, LAMP, Mesh, PAPER, type V3 } from "./mesh.ts";

// Everything in the scene, in metres. The track runs along z, and the train faces +z, toward the camera on Home.

const mirror = (p: V3): V3 => [-p[0], p[1], p[2]];

// The same city every time: a small fixed-seed generator.
function dice(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const CAR = 17, GAP = 0.7, CARS = 5;

export function train(): Mesh {
  const m = new Mesh(1);
  // Both sides of the nose, so its two halves can't drift apart.
  const both = (points: V3[], mat: number) => m.face(points, mat).face(points.map(mirror).reverse(), mat);

  // The nose, bottom to top: a jutting chin, a lamp panel, a raked windscreen and a cap.
  const chin: V3[] = [[1.42, 0.55, -0.1], [1.42, 1.05, 0.35], [1.42, 2.05, 0.55], [1.2, 3.35, -0.65], [1.05, 3.85, -1.5]];
  const mats = [INK, PAPER, INK, GO];
  for (let i = 0; i < 4; i++) m.face([mirror(chin[i]), chin[i], chin[i + 1], mirror(chin[i + 1])], mats[i]);
  // Cheeks, from the nose back to where the straight sides start.
  const side: V3[] = [[1.5, 0.55, -2.2], [1.5, 1.05, -2.2], [1.5, 2.05, -2.2], [1.5, 3.35, -2.2], [1.05, 3.85, -2.2]];
  for (let i = 0; i < 4; i++) both([chin[i], side[i], side[i + 1], chin[i + 1]], [INK, PAPER, INK, GO][i]);

  // Lamps set like a pair of narrowed eyes, in black sockets.
  const on = (x: number, y: number, out: number): V3 => [x, y, 0.35 + (y - 1.05) * 0.2 + out];
  both([on(0.3, 1.5, 0.02), on(1.4, 1.62, 0.02), on(1.4, 2.03, 0.02), on(0.22, 1.72, 0.02)].map((p) => p as V3), INK);
  both([on(0.52, 1.56, 0.05), on(1.34, 1.68, 0.05), on(1.36, 1.93, 0.05), on(0.46, 1.68, 0.05)], LAMP);
  // A green chevron under them, pointing down the line.
  both([on(0, 1.1, 0.03), on(1.41, 1.36, 0.03), on(1.41, 1.5, 0.03), on(0, 1.32, 0.03)], GO);
  // The destination blind at the top of the windscreen, and a coupler.
  const glass = (x: number, y: number): V3 => [x, y, 0.55 - ((y - 2.05) / 1.3) * 1.2 + 0.03];
  m.face([glass(-0.72, 2.92), glass(0.72, 2.92), glass(0.72, 3.2), glass(-0.72, 3.2)], LAMP);
  // A slash of reflection across the glass.
  m.face([glass(-1.05, 2.12), glass(-0.7, 2.12), glass(-0.2, 2.84), glass(-0.42, 2.84)], DEEP);
  m.box(0, 0.55, 0.35, 0.5, 0.35, 0.9, INK);

  for (let c = 0; c < CARS; c++) {
    const front = c === 0 ? -2.2 : -(c * (CAR + GAP)), back = -(c * (CAR + GAP) + CAR), mid = (front + back) / 2, len = front - back;
    m.box(0, 0.8, mid, 2.7, 0.5, len, INK);
    m.box(0, 2.2, mid, 3, 2.3, len, PAPER);
    m.box(0, 3.6, mid, 2.1, 0.5, len, GO);
    m.box(0, 3.95, mid - 2, 1.5, 0.3, 4, INK);
    for (const x of [-1.5, 1.5]) {
      m.box(x, 1.4, mid, 0.06, 0.3, len, GO);
      m.box(x, 2.6, mid, 0.05, 0.85, len - 0.8, INK);
      for (let d = 0; d < 4; d++) m.box(x, 2.12, back + 2.1 + d * 4.1, 0.09, 1.95, 1.3, PAPER).box(x, 2.6, back + 2.1 + d * 4.1, 0.12, 0.7, 0.8, INK);
    }
    if (c < CARS - 1) m.box(0, 2, back - GAP / 2, 2.2, 2.4, GAP, INK);
  }
  return m;
}

export function world(): Mesh {
  const m = new Mesh(), roll = dice(213);

  // The deck the track runs on, with two lines of rail.
  m.box(0, -0.6, -120, 13, 1, 420, DEEP);
  for (const x of [-6.4, 6.4]) m.box(x, 0.35, -120, 0.35, 1, 420, INK);
  for (const lane of [0, -4]) {
    for (const x of [-0.72, 0.72]) m.box(lane + x, 0.17, -120, 0.14, 0.18, 420, PAPER);
    for (let z = 24; z > -130; z -= 1.5) m.box(lane, -0.02, z, 2.6, 0.14, 0.5, INK);
  }

  // Frames over the track, with the wires they hold up.
  for (let z = 10; z > -280; z -= 22) {
    for (const x of [-6.1, 6.1]) m.box(x, 3.4, z, 0.28, 6.8, 0.28, INK);
    m.box(0, 6.5, z, 12.6, 0.24, 0.24, INK).box(0, 5.9, z, 12.6, 0.14, 0.14, INK);
    for (let x = -5; x <= 5; x += 2) m.box(x, 6.2, z, 0.1, 0.6, 0.1, INK);
  }
  for (const x of [0, -4]) m.box(x, 5.4, -120, 0.05, 0.05, 420, INK);

  // The platform.
  m.box(4.3, 0.45, -42, 4, 1.1, 68, GO);
  m.box(2.6, 1.02, -42, 0.35, 0.06, 68, PAPER);
  m.box(4.6, 5.1, -42, 4.4, 0.3, 60, INK);
  for (let z = -16; z >= -68; z -= 8.6) m.box(5.2, 3, z, 0.3, 4.2, 0.3, INK);
  for (let z = -20; z >= -64; z -= 14) {
    m.box(4, 4.35, z, 0.14, 0.75, 4.6, GO).box(3.9, 4.35, z, 0.05, 0.2, 3.2, PAPER).box(4, 4.85, z, 0.06, 0.4, 3, INK);
    m.box(5.6, 1.4, z + 5, 0.6, 0.14, 2.6, GO).box(5.85, 1.75, z + 5, 0.1, 0.5, 2.6, GO);
  }

  // The city, in rows that rise away from the line.
  for (const s of [-1, 1]) {
    for (const [near, tall, step] of [[13, 9, 9], [27, 20, 14], [48, 38, 21]]) {
      for (let z = 30; z > -270; z -= step) {
        const w = step * (0.6 + roll() * 0.35), d = step * (0.65 + roll() * 0.3), h = tall * (0.45 + roll()), x = s * (near + roll() * 5 + w / 2), dark = roll() < 0.45;
        m.box(x, h / 2 - 9, z, w, h + 9, d, dark ? INK : DEEP);
        if (z > -150) {
          // Window bands on the two sides that can be seen.
          for (let y = 1.2; y < h - 6; y += 2.1) {
            if (roll() < 0.3) continue;
            const lit = roll() < 0.3 ? PAPER : GO, from = roll() * 0.3, to = 0.55 + roll() * 0.4;
            m.box(x - s * (w / 2 + 0.02), y, z - d / 2 + (d * (from + to)) / 2, 0.08, 0.75, d * (to - from), lit);
            m.box(x - w / 2 + (w * (from + to)) / 2, y, z + d / 2 + 0.02, w * (to - from), 0.75, 0.08, lit);
          }
        }
        if (roll() < 0.4) m.box(x, h - 3.4, z, w * 0.3, 2.4, d * 0.3, INK);
      }
    }
  }
  return m;
}
