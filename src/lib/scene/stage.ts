import { createPainter, type Inks } from "./gl.ts";
import type { V3 } from "./mesh.ts";
import { HOME, LOOKS, type Shot, type Stop } from "./shots.ts";
import { train, world } from "./world.ts";

const mixV = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function between(a: Shot, b: Shot, t: number): Shot {
  const pair = (p: [number, number], q: [number, number]): [number, number] => [mix(p[0], q[0], t), mix(p[1], q[1], t)];
  return {
    eye: mixV(a.eye, b.eye, t), at: mixV(a.at, b.at, t), fov: mix(a.fov, b.fov, t), roll: mix(a.roll, b.roll, t),
    shift: pair(a.shift, b.shift), tall: pair(a.tall ?? a.shift, b.tall ?? b.shift), train: mix(a.train, b.train, t),
  };
}

// Fast at first, then a long settle.
export const settle = (t: number) => 1 - Math.pow(1 - t, 4);

function ink(name: string): V3 {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export type Stage = {
  // Leans the camera toward a stop on the menu.
  look(stop: Stop): void;
  destroy(): void;
};

export function createStage(canvas: HTMLCanvasElement, { reduced }: { reduced: boolean }): Stage | null {
  const still = world().data, moving = train().data, data = new Float32Array(still.length + moving.length);
  data.set(still);
  data.set(moving, still.length);
  const inks: Inks = { go: ink("--go"), deep: ink("--deep"), ray: ink("--ray") };
  const painter = createPainter(canvas, data, inks);
  if (!painter) return null;

  let from = HOME, to = HOME, now = HOME, began = 0, lasts = 0, frame = 0;

  const paint = (phase = 0) => painter.draw(now, phase);
  function tick(time: number) {
    const t = Math.min(1, (time - began) / lasts);
    now = between(from, to, settle(t));
    // The sky's rays flicker while the camera is moving and hold still once it stops.
    paint(t < 0.7 ? Math.floor(time / 60) % 97 : 0);
    frame = t < 1 ? requestAnimationFrame(tick) : 0;
  }
  function move(start: Shot, end: Shot, ms: number) {
    cancelAnimationFrame(frame);
    frame = 0;
    from = start;
    to = end;
    if (reduced) {
      now = end;
      paint();
      return;
    }
    now = start;
    lasts = ms;
    began = performance.now();
    frame = requestAnimationFrame(tick);
  }

  // The train pulls in once.
  move({ ...HOME, train: -70, fov: HOME.fov + 14 }, HOME, 1500);

  const resize = new ResizeObserver(() => { if (!frame) paint(); });
  resize.observe(canvas);
  const lost = (event: Event) => { event.preventDefault(); canvas.hidden = true; };
  canvas.addEventListener("webglcontextlost", lost);
  canvas.dataset.ready = "";

  return {
    look(stop) { move(now, { ...HOME, ...LOOKS[stop] }, 650); },
    destroy() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      painter.destroy();
    },
  };
}
