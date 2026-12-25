// The loop that ties the pond to the page: it reads where the words are, moves the koi, and draws.
// It runs on Home, and while the dots carry one page's words, or one tab's, to the next. Otherwise it draws the plain ground
// once and stops asking for frames.
import { ease, lerp } from "./creatures.ts";
import { CROSSING_MS, drawCrossing, pageOpacity, readDots, type Dot } from "./crossing.ts";
import { createPond, type Box, type Palette, type Pond } from "./pond.ts";
import { createSurface } from "./surface.ts";
import { traceWords } from "./words.ts";

export type Stage = { enter(page: { path: string }): void; leave(from?: string): void; swap(part: string): void; repaint(): void; destroy(): void };

// The dots on the way between two pages. `to` is read off the new page at the first frame, once it's laid out and scrolled.
// `part` picks out what is changing: the whole page, or one part of it.
type Crossing = { part: string; from: Dot[]; to: Dot[] | null; began: number; scroll: number; water: number };

const COLOURS = ["bg", "wet", "ink", "white", "red", "sumi", "lotus", "pad", "gold", "fin"] as const;
// A phone's address bar sliding away changes the height by less than this, and isn't worth new koi.
const NEW_HEIGHT = 120;
// How strongly the bands of light show on Home. Elsewhere there are none.
const HOME_WATER = .4;

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

// Null when the browser can't draw the water. While it can, <html> has data-pond, which is what tells
// the page's CSS that the name is drawn in dots and the canvas is worth showing.
export function createStage(canvas: HTMLCanvasElement, { reduced }: { reduced: boolean }): Stage | null {
  const made = createSurface(canvas);
  if (!made) return null;
  const surface = made, root = document.documentElement, stop = new AbortController();
  let palette = readPalette(), pond: Pond | null = null, home = false;
  let ready = false, over = false, frame = 0, last = 0, tide = 8, rippled = 0;
  let path: string | null = null, left: { path: string; dots: Dot[] } | null = null, crossing: Crossing | null = null;
  let water = 0, safety: ReturnType<typeof setTimeout> | undefined;
  // The window the koi were last placed for.
  let stocked = { cols: 0, height: 0 };

  function readPalette(): Palette {
    const style = getComputedStyle(root);
    return Object.fromEntries(COLOURS.map((name) => [name, style.getPropertyValue(`--${name}`).trim()])) as Palette;
  }

  // The words koi keep clear of, in dots, measured from the top of the page.
  function calmBoxes(): Box[] {
    const { cell } = surface;
    return [...document.querySelectorAll("[data-calm]")].map((el) => {
      const { left, top, width, height } = el.getBoundingClientRect();
      return { x: left / cell, y: (top + scrollY) / cell, w: width / cell, h: height / cell };
    });
  }

  function stock() {
    pond = createPond(surface.cols, surface.rows);
    stocked = { cols: surface.cols, height: innerHeight };
  }

  // Looked up each time, since some pages share a <main> and others bring their own.
  const find = (part: string) => document.querySelector<HTMLElement>(part);
  let faded: HTMLElement | null = null;

  // Fades the part that's changing. Only one element is ever faded, so none is left hidden when another takes its place.
  function fade(el: HTMLElement | null, opacity: number) {
    if (faded !== el) faded?.style.removeProperty("opacity");
    faded = el;
    if (el) el.style.opacity = String(opacity);
  }

  function finish() {
    clearTimeout(safety);
    crossing = null;
    fade(null, 1);
  }

  // Hides `part` until the dots recorded by `leave` have arrived.
  function begin(part: string, from: Dot[]) {
    crossing = { part, from, to: null, began: performance.now(), scroll: scrollY, water };
    fade(find(part), 0);
    // Frames stop in a hidden tab, and the page mustn't wait for them.
    safety = setTimeout(() => { finish(); wake(); }, CROSSING_MS + 200);
  }

  // Draws the dots over whatever is on the layers, and fades the new page in at the end.
  function drawCross(now: number) {
    const { layer, type, cols, rows, cell } = surface, c = crossing!;
    if (!c.to) {
      const el = find(c.part);
      if (el) traceWords(el, layer, cell);
      c.to = readDots(layer, type, cols, rows);
      c.scroll = scrollY;
    }
    const at = Math.min(1, Math.max(0, (now - c.began) / CROSSING_MS)), shown = pageOpacity(at), picture = layer.createImageData(cols, rows);
    drawCrossing(c.from, c.to, at, (scrollY - c.scroll) / cell, cols, rows, picture.data);
    surface.clear();
    layer.putImageData(picture, 0, 0);
    // On Home the dots stay. Elsewhere they give way to the page.
    if (!home && shown) { layer.save(); layer.globalCompositeOperation = "destination-in"; layer.globalAlpha = 1 - shown; layer.fillRect(0, 0, cols, rows); layer.restore(); }
    fade(find(c.part), shown);
    water = lerp(c.water, home ? HOME_WATER : 0, ease(at));
    if (at >= 1) finish();
  }

  function drawHome(dt: number) {
    if (!pond) stock();
    const calm = calmBoxes(), { layer, type, cell } = surface;
    if (dt) pond!.step(dt, calm);
    layer.save(); layer.translate(0, -scrollY / cell); pond!.draw(layer, palette, calm); layer.restore();
    const name = document.querySelector<HTMLElement>("h1[data-drawn]");
    if (name) traceWords(name, type, cell);
  }

  function draw(now: number) {
    frame = 0;
    const dt = reduced || !last ? 0 : Math.min(.05, (now - last) / 1000);
    tide += dt;
    surface.clear();
    // The koi hold still while the dots travel. The water doesn't.
    if (home) drawHome(crossing ? 0 : dt);
    water = home ? HOME_WATER : 0;
    if (crossing) drawCross(performance.now());
    surface.present({ time: tide, water, bg: channels(palette.bg), wet: channels(palette.wet) }, dt);
    root.dataset.pond = "";
    last = now;
    if (crossing || (home && !reduced)) wake(); else last = 0;
  }

  function wake() {
    if (ready && !over && !frame) frame = requestAnimationFrame(draw);
  }

  function end() {
    over = true;
    stop.abort();
    cancelAnimationFrame(frame);
    finish();
    delete root.dataset.pond;
  }

  const listen = <K extends keyof WindowEventMap>(name: K, heard: (event: WindowEventMap[K]) => void) => addEventListener(name, heard, { signal: stop.signal, passive: true });
  canvas.addEventListener("webglcontextlost", end, { signal: stop.signal });
  listen("resize", () => {
    // The dots' places only hold for the window they were read in.
    if (crossing && Math.ceil(innerWidth / surface.cell) !== surface.cols) finish();
    surface.resize();
    if (surface.cols !== stocked.cols || Math.abs(innerHeight - stocked.height) >= NEW_HEIGHT) pond = null;
    wake();
  });
  // Home scrolls only in a very short window. A moving pond already redraws every frame; a still one needs telling.
  listen("scroll", () => { if (home) wake(); });
  if (!reduced) {
    listen("pointermove", ({ clientX, clientY, pointerType, timeStamp }) => {
      if (!home || pointerType === "touch" || timeStamp - rippled < 130) return;
      rippled = timeStamp;
      surface.ripple(clientX, clientY, .2);
    });
    listen("pointerdown", ({ clientX, clientY, target }) => {
      if (!home || (target instanceof Element && target.closest("a, button"))) return;
      surface.ripple(clientX, clientY, 1);
      pond?.feed(clientX / surface.cell, (clientY + scrollY) / surface.cell);
    });
  }

  // The name is drawn in the page's own type, so the first frame waits for it. A font that fails to load is no reason to wait forever.
  document.fonts.load(`400 100px ${getComputedStyle(document.body).fontFamily}`).catch(() => {}).then(() => { ready = true; wake(); });

  return {
    // Call before the browser paints the new page, which is then hidden until the dots arrive. There's a crossing only from the page
    // `leave` last recorded, so a click that opened a new tab, or led nowhere, comes to nothing.
    enter(page) {
      if (over || page.path === path) return;
      const from = left && left.path === path ? left.dots : null;
      finish();
      left = null; path = page.path; home = path === "/";
      if (from?.length && ready) begin("main", from);
      wake();
    },
    // The same, for one part of a page that has just changed. What's above it, such as the title and the tabs, stays as it is.
    swap(part) {
      const top = (find(part)?.getBoundingClientRect().top ?? 0) / surface.cell;
      const from = left && left.path === path ? left.dots.filter(([, y]) => y >= top) : [];
      if (over) return;
      finish();
      left = null;
      if (from.length && ready) begin(part, from);
      wake();
    },
    // Records what's on screen as dots. Call before the page changes. Part-way through a crossing, that's the dots wherever they are.
    leave(from = path ?? "") {
      if (over || reduced || !ready) return;
      const { layer, type, cols, rows, cell } = surface;
      if (crossing) { left = { path: from, dots: crossing.to ? readDots(layer, type, cols, rows) : crossing.from }; return; }
      if (!home) surface.clear();
      const el = find("main");
      if (el) traceWords(el, layer, cell);
      left = { path: from, dots: readDots(layer, type, cols, rows) };
    },
    repaint() { palette = readPalette(); wake(); },
    destroy() { end(); surface.destroy(); },
  };
}
