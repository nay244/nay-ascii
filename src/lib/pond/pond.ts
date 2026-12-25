// Where the koi and the lily pads are, and how the koi swim. Positions are in dots, on the page rather than the window. No DOM.
import { clamp, drawKoi, drawLotus, drawPad, follow, noise, PATTERNS, TAU, type Patch, type Point } from "./creatures.ts";

export type Box = { x: number; y: number; w: number; h: number };
export type Palette = Record<"bg" | "wet" | "ink" | "white" | "red" | "sumi" | "lotus" | "pad" | "gold" | "fin", string>;
export type Pond = {
  heads(): [number, number][];
  step(dt: number, calm: Box[]): void;
  feed(x: number, y: number): void;
  draw(ctx: CanvasRenderingContext2D, palette: Palette, calm: Box[]): void;
};

type Koi = { id: number; angle: number; length: number; width: number; patches: Patch[]; points: Point[] };
type Pad = { x: number; y: number; r: number; turn: number; flower: boolean };

const JOINTS = 16;
// Below this many dots across, the window is a phone's: fewer, smaller koi and one lily pad.
const SMALL = 130;
// How far above the words a koi starts to turn away. Any nearer and a koi can't turn in time.
const CLEAR = 26;

export function createPond(cols: number, rows: number): Pond {
  const small = cols < SMALL, count = small ? 4 : 6;
  // The clock starts part-way, so a pond that never moves is drawn mid-stroke.
  let t = 8, food: { x: number; y: number; until: number } | null = null;

  const koi: Koi[] = Array.from({ length: count }, (_, i) => {
    const length = (small ? 26 : 44) * (.72 + noise(i + 3) * .5), angle = noise(i + 5) * TAU;
    const x = cols * (small ? .15 + .7 * noise(i + 40) : .3 + .6 * (i / (count - 1)));
    const y = rows * (small ? .08 + .26 * noise(i + 9) : [.2, .6, .16, .5, .62, .3][i]);
    const points = Array.from({ length: JOINTS }, (_, j): Point => [x - Math.cos(angle) * j * length / (JOINTS - 1), y - Math.sin(angle) * j * length / (JOINTS - 1)]);
    return { id: i * 1.7, angle, length, width: length * .115, patches: PATTERNS[i % PATTERNS.length], points };
  });

  // Across, down, size, how it's turned, and whether it's in flower.
  const places: [number, number, number, number, boolean][] = small
    ? [[.95, .2, 1, 2.4, true]]
    : [[.955, .26, 1.25, 2.5, true], [.985, .62, .7, 1.4, false], [.02, .17, .9, .2, false], [.47, .06, .55, 5.4, false]];
  const pads: Pad[] = places.map(([x, y, size, turn, flower]) => ({ x: x * cols, y: y * rows, r: (small ? 11 : 17) * size, turn, flower }));

  return {
    heads: () => koi.map(({ points: [[x, y]] }) => [x, y]),
    feed(x, y) { food = { x, y, until: t + 5 }; },

    step(dt, calm) {
      t += dt;
      if (food && t >= food.until) food = null;
      const top = Math.min(...calm.map((box) => box.y));
      for (const k of koi) {
        const head = k.points[0], towards = (x: number, y: number) => Math.atan2(y - head[1], x - head[0]);
        let speed = 9 + 3 * Math.sin(t * .5 + k.id);
        // Left alone, a koi wanders. Each rule below overrides the one before it.
        let want = k.angle + Math.sin(t * .35 + k.id * 3) * .9 + Math.sin(t * .8 + k.id) * .4;
        const near = head[1] > top - CLEAR;
        if (food) {
          if (Math.hypot(food.x - head[0], food.y - head[1]) > 5) { want = towards(food.x, food.y); speed = 24; }
        } else {
          if (head[0] < 10 || head[0] > cols - 10 || head[1] < 10 || head[1] > rows - 10) want = towards(cols * .5, rows * .42);
          for (const other of koi) if (other !== k && Math.hypot(head[0] - other.points[0][0], head[1] - other.points[0][1]) < 16) want = towards(...other.points[0]) + Math.PI;
          // Swim round the words, not under them.
          if (near) want = towards(cols * .5, rows * .25);
        }
        let turn = ((want - k.angle) % TAU + TAU) % TAU;
        if (turn > Math.PI) turn -= TAU;
        k.angle += clamp(turn, -1, 1) * dt * (near ? 2.4 : 1.05);
        const heading = k.angle + Math.sin(t * speed * .28 + k.id) * .32;
        head[0] += Math.cos(heading) * speed * dt; head[1] += Math.sin(heading) * speed * dt;
        follow(k.points, k.length / (JOINTS - 1));
      }
    },

    draw(ctx, palette, calm) {
      for (const k of koi) drawKoi(ctx, k.points, k.width, palette, { t, id: k.id, patches: k.patches });
      for (const p of pads) {
        drawPad(ctx, p.x, p.y, p.r, p.turn + Math.sin(t * .3 + p.x) * .05, palette);
        if (p.flower) drawLotus(ctx, p.x - p.r * .35, p.y + p.r * .2, p.r * .8, palette);
      }
      // Dots shrink away towards the words in steps, so nothing is cut along a straight edge.
      const edge = small ? 7 : 12;
      ctx.save(); ctx.globalCompositeOperation = "destination-out";
      for (const { x, y, w, h } of calm) {
        ctx.globalAlpha = .2;
        for (let i = 0; i < edge; i++) { ctx.beginPath(); ctx.roundRect(x - edge + i, y - edge + i, w + (edge - i) * 2, h + (edge - i) * 2, edge - i + 3); ctx.fill(); }
        ctx.globalAlpha = 1; ctx.beginPath(); ctx.roundRect(x - 1, y - 1, w + 2, h + 2, 3); ctx.fill();
      }
      ctx.restore();
    },
  };
}
