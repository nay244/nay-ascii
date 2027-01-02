import { createPainter, type Inks } from "./gl.ts";
import type { V3 } from "./mesh.ts";
import { garden } from "./garden.ts";
import { ABOVE, HOME, LOOKS, PLACES, type Place, type Shot, type Stop } from "./shots.ts";

const mixV = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function between(a: Shot, b: Shot, t: number): Shot {
  const pair = (p: [number, number], q: [number, number]): [number, number] => [mix(p[0], q[0], t), mix(p[1], q[1], t)];
  return {
    eye: mixV(a.eye, b.eye, t), at: mixV(a.at, b.at, t), fov: mix(a.fov, b.fov, t), roll: mix(a.roll, b.roll, t),
    shift: pair(a.shift, b.shift), tall: pair(a.tall ?? a.shift, b.tall ?? b.shift),
  };
}

// Fast at first, then a long settle.
export const settle = (t: number) => 1 - Math.pow(1 - t, 4);

function ink(name: string): V3 {
  const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

// How long the sand takes to rake.
const WAKE = 2200;

export type Stage = {
  // Leans the camera toward a stop on Home's menu.
  look(stop: Stop): void;
  // Takes the camera to another page's spot.
  go(place: Place): void;
  destroy(): void;
};

export function createStage(canvas: HTMLCanvasElement, { reduced, place }: { reduced: boolean; place: Place }): Stage | null {
  const inks: Inks = { go: ink("--go"), deep: ink("--deep"), ink: ink("--ink"), paper: ink("--paper") };
  const painter = createPainter(canvas, new Float32Array(garden().data), inks);
  if (!painter) return null;

  let from = ABOVE, to = ABOVE, now = ABOVE, began = 0, lasts = 0, frame = 0, wake = reduced ? 1 : 0;
  const born = performance.now();

  const paint = (phase = 0) => painter.draw(now, wake, phase);
  function tick(time: number) {
    const t = Math.min(1, Math.max(0, time - began) / lasts);
    now = between(from, to, settle(t));
    wake = Math.min(1, Math.max(0, (time - born) / WAKE));
    // The sky's rays flicker while the camera is moving and hold still once it stops.
    paint(t < 0.7 ? Math.floor(time / 60) % 97 : 0);
    frame = t < 1 || wake < 1 ? requestAnimationFrame(tick) : 0;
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

  // The camera comes down to the garden once, while the sand is raked.
  move(ABOVE, PLACES[place], 1500);

  const resize = new ResizeObserver(() => { if (!frame) paint(); });
  resize.observe(canvas);
  const lost = (event: Event) => { event.preventDefault(); canvas.hidden = true; };
  canvas.addEventListener("webglcontextlost", lost);
  canvas.dataset.ready = "";

  return {
    look(stop) { move(now, { ...HOME, ...LOOKS[stop] }, 650); },
    go(place) { move(now, PLACES[place], 1100); },
    destroy() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      painter.destroy();
    },
  };
}
