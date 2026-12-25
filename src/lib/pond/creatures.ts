// Koi, lily pads and lotus: how they look, not where they are. All sizes are in dots.
import type { Palette } from "./pond.ts";

export const TAU = Math.PI * 2;
export const clamp = (v: number, low = 0, high = 1) => Math.min(high, Math.max(low, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
// The same number for the same n every time, from 0 to 1, so the pond opens the same way for everyone.
export const noise = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

export type Point = [x: number, y: number];
type Context = CanvasRenderingContext2D;
// A coloured patch: how far along the body, how far to the side, its size, and whether it's black.
export type Patch = [along: number, side: number, size: number, black?: boolean];

export const PATTERNS: Patch[][] = [
  [[.1, 0, .75], [.4, .35, .95], [.68, -.3, .7]],
  [[.12, 0, .5], [.35, -.3, 1.05], [.55, .5, .35, true], [.75, .1, .7]],
  [[.05, 0, 1.2], [.3, 0, 1.2], [.52, 0, 1], [.75, 0, .8]],
  [[.13, 0, .62]],
  [[.25, .4, .8], [.45, -.5, .45, true], [.62, .2, .8], [.2, -.4, .3, true]],
];

// A head that has moved pulls the rest of the body after it.
export function follow(points: Point[], gap: number) {
  for (let i = 1; i < points.length; i++) {
    const dx = points[i][0] - points[i - 1][0], dy = points[i][1] - points[i - 1][1], d = Math.hypot(dx, dy);
    if (d > gap) { points[i][0] = points[i - 1][0] + dx / d * gap; points[i][1] = points[i - 1][1] + dy / d * gap; }
  }
}

// `points` run from head to tail and `W` is the widest half-width.
export function drawKoi(c: Context, points: Point[], W: number, palette: Palette, { t, id, patches }: { t: number; id: number; patches: Patch[] }) {
  const n = points.length, left: Point[] = [], right: Point[] = [];
  // At each point: the direction across the body, then the direction towards the tail.
  const across: [number, number, number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const dx = (b[0] - a[0]) / d, dy = (b[1] - a[1]) / d, w = W * Math.pow(Math.sin(Math.PI * Math.pow(i / (n - 1) * .9 + .055, .62)), .85);
    across.push([-dy, dx, dx, dy]);
    left.push([points[i][0] - dy * w, points[i][1] + dx * w]);
    right.push([points[i][0] + dy * w, points[i][1] - dx * w]);
  }
  const at = (along: number) => { const i = Math.round(along * (n - 1)); return [points[i], across[i]] as const; };
  const body = () => {
    // The snout is a rounded cap in front of the first pair of points.
    const [head, f] = at(0), w0 = Math.hypot(left[0][0] - head[0], left[0][1] - head[1]);
    const tip = (k: number): Point => [head[0] - f[2] * w0 * 1.5 + f[0] * k * w0, head[1] - f[3] * w0 * 1.5 + f[1] * k * w0];
    c.beginPath(); c.moveTo(...right[0]); c.bezierCurveTo(...tip(-.75), ...tip(.75), ...left[0]);
    for (let i = 1; i < n; i++) c.lineTo(...left[i]);
    for (let i = n - 1; i >= 0; i--) c.lineTo(...right[i]);
    c.closePath();
  };

  // A shadow, so a white koi reads on pale water.
  c.save(); c.translate(W * .7, W * .9); c.globalAlpha = .28; c.fillStyle = palette.sumi; body(); c.fill(); c.restore();

  // Tail and fins: thin, so their dots are small.
  const [end, e] = at(1), T = W * 2.5;
  c.fillStyle = palette.fin; c.globalAlpha = .62;
  c.beginPath(); c.moveTo(end[0] - e[2] * W * .5, end[1] - e[3] * W * .5);
  c.quadraticCurveTo(end[0] + e[2] * T * .5 + e[0] * T * .3, end[1] + e[3] * T * .5 + e[1] * T * .3, end[0] + e[2] * T + e[0] * T * .62, end[1] + e[3] * T + e[1] * T * .62);
  c.lineTo(end[0] + e[2] * T * .55, end[1] + e[3] * T * .55);
  c.lineTo(end[0] + e[2] * T - e[0] * T * .62, end[1] + e[3] * T - e[1] * T * .62);
  c.quadraticCurveTo(end[0] + e[2] * T * .5 - e[0] * T * .3, end[1] + e[3] * T * .5 - e[1] * T * .3, end[0] - e[2] * W * .5, end[1] - e[3] * W * .5);
  c.fill();
  const flap = .75 + .25 * Math.sin(t * 2.2 + id);
  for (const [along, length] of [[.27, 1.9], [.62, 1.05]]) for (const side of [1, -1]) {
    const [p, m] = at(along), nx = m[0] * side, ny = m[1] * side, l = W * length;
    c.beginPath(); c.moveTo(p[0] + nx * W * .6, p[1] + ny * W * .6);
    c.quadraticCurveTo(p[0] + nx * (W + l * flap), p[1] + ny * (W + l * flap), p[0] + nx * (W * .8 + l * .8 * flap) + m[2] * l * 1.05, p[1] + ny * (W * .8 + l * .8 * flap) + m[3] * l * 1.05);
    c.quadraticCurveTo(p[0] + nx * W + m[2] * l * .5, p[1] + ny * W + m[3] * l * .5, p[0] + nx * W * .6 + m[2] * l * .5, p[1] + ny * W * .6 + m[3] * l * .5);
    c.fill();
  }

  c.globalAlpha = 1; c.fillStyle = palette.white; body(); c.fill();
  c.save(); body(); c.clip();
  for (const [along, side, size, black] of patches) {
    // Three overlapping blots, so no patch is a plain circle.
    const [p, m] = at(along), x = p[0] + m[0] * side * W, y = p[1] + m[1] * side * W, seed = along * 91 + side * 17;
    c.fillStyle = black ? palette.sumi : palette.red; c.beginPath();
    for (let blot = 0; blot < 3; blot++) {
      const turn = noise(seed + blot) * TAU, away = blot ? .62 : 0, r = size * W * (blot ? .42 + noise(seed + blot + 5) * .4 : .72);
      const bx = x + Math.cos(turn) * size * W * away, by = y + Math.sin(turn) * size * W * away;
      c.moveTo(bx + r, by); c.arc(bx, by, r, 0, TAU);
    }
    c.fill();
  }
  c.restore();

  if (W > 2.2) {
    const [p, m] = at(.05); c.fillStyle = palette.sumi;
    for (const side of [1, -1]) c.fillRect(p[0] + m[0] * side * W * .55 - .5, p[1] + m[1] * side * W * .55 - .5, 1.1, 1.1);
  }
}

export function drawPad(c: Context, x: number, y: number, r: number, turn: number, palette: Palette) {
  c.save(); c.translate(x, y); c.rotate(turn); c.fillStyle = palette.pad; c.globalAlpha = r > 5 ? .8 : 1;
  c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, .32, TAU - .32); c.closePath(); c.fill();
  if (r > 5) {
    // Veins, cut out of the leaf.
    c.globalCompositeOperation = "destination-out"; c.globalAlpha = .6; c.lineWidth = .8;
    for (let i = 1; i < 7; i++) {
      const a = .32 + i * (TAU - .64) / 7;
      c.beginPath(); c.moveTo(Math.cos(a) * r * .15, Math.sin(a) * r * .15); c.lineTo(Math.cos(a) * r * .88, Math.sin(a) * r * .88); c.stroke();
    }
  }
  c.restore();
}

export function drawLotus(c: Context, x: number, y: number, r: number, palette: Palette) {
  c.save(); c.translate(x, y); c.fillStyle = palette.lotus;
  // Eight outer petals, then eight smaller ones between them.
  for (const [size, alpha, offset] of [[1, .62, 0], [.7, 1, .39]]) {
    c.globalAlpha = alpha;
    for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * TAU / 8 + offset); c.beginPath(); c.ellipse(r * size * .55, 0, r * size * .5, r * size * .23, 0, 0, TAU); c.fill(); c.restore(); }
  }
  c.globalAlpha = 1; c.fillStyle = palette.gold; c.beginPath(); c.arc(0, 0, r * .2, 0, TAU); c.fill(); c.restore();
}
