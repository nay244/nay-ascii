// How one page's dots become the next page's. Positions are in dots, on the window. No DOM.
import { clamp, ease, lerp, noise } from "./creatures.ts";

export type Dot = [x: number, y: number, r: number, g: number, b: number, a: number];

export const CROSSING_MS = 900;
// The share of the crossing the dots travel for, and the point where the page starts to fade in over them.
const TRAVEL = .78, FADE = .74;

// Everything on the two layers, as a list. A lettered dot covers whatever is under it, as it does on screen.
export function readDots(layer: CanvasRenderingContext2D, type: CanvasRenderingContext2D, cols: number, rows: number): Dot[] {
  const under = layer.getImageData(0, 0, cols, rows).data, over = type.getImageData(0, 0, cols, rows).data, dots: Dot[] = [];
  for (let i = 0; i < under.length; i += 4) {
    const from = over[i + 3] > 60 ? over : under;
    if (from[i + 3] > 40) dots.push([i / 4 % cols, Math.floor(i / 4 / cols), from[i], from[i + 1], from[i + 2], from[i + 3]]);
  }
  return dots;
}

// Fills `out` (cols × rows × 4) for a moment from 0 to 1. `lift` is how far the page has scrolled since it began, in dots.
export function drawCrossing(from: Dot[], to: Dot[], at: number, lift: number, cols: number, rows: number, out: Uint8ClampedArray): void {
  if (!from.length || !to.length) return;
  const go = clamp(at / TRAVEL), count = Math.max(from.length, to.length);
  for (let i = 0; i < count; i++) {
    // Both lists run top to bottom, so dots stay in roughly the same part of the window. The shorter list is used more than once.
    const a = from[Math.floor(i / count * from.length)], b = to[Math.floor(i / count * to.length)];
    // Each sets off at its own moment and swings wide on the way, in currents that neighbours share.
    const k = ease(clamp(go * 1.45 - noise(i) * .45)), swing = Math.sin(k * Math.PI), current = i * .0021;
    const x = Math.round(lerp(a[0], b[0], k) + swing * (Math.sin(current + go * 4) * 20 + (noise(i + 5) - .5) * 14));
    const y = Math.round(lerp(a[1], b[1], k) + swing * (Math.cos(current * 1.7 + go * 3) * 14 + (noise(i + 9) - .5) * 14) - lift * k);
    if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
    const spot = (y * cols + x) * 4;
    for (let c = 0; c < 4; c++) out[spot + c] = Math.round(lerp(a[c + 2], b[c + 2], k));
  }
}

// How solid the page itself is: clear until the dots have all but landed, then easing in.
export const pageOpacity = (at: number): number => ease((at - FADE) / (1 - FADE));
