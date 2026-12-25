// The loop that ties the pond to the page: it reads where the words are, moves the koi, and draws.
// It runs on Home. Everywhere else it draws the plain ground once and stops asking for frames.
import { createPond, type Box, type Palette, type Pond } from "./pond.ts";
import { createSurface } from "./surface.ts";
import { traceWords } from "./words.ts";

export type Stage = { enter(page: { path: string }): void; leave(from: string): void; repaint(): void; destroy(): void };

const COLOURS = ["bg", "wet", "ink", "white", "red", "sumi", "lotus", "pad", "gold", "fin"] as const;
// A phone's address bar sliding away changes the height by less than this, and isn't worth new koi.
const NEW_HEIGHT = 120;

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

// Null when the browser can't draw the water. While it can, <html> has data-pond, which is what tells
// the page's CSS that the name is drawn in dots and the canvas is worth showing.
export function createStage(canvas: HTMLCanvasElement, { reduced }: { reduced: boolean }): Stage | null {
  const made = createSurface(canvas);
  if (!made) return null;
  const surface = made, root = document.documentElement, stop = new AbortController();
  let palette = readPalette(), pond: Pond | null = null, home = false;
  let ready = false, over = false, frame = 0, last = 0, tide = 8, rippled = 0;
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
    if (home) drawHome(dt);
    surface.present({ time: tide, water: home ? .4 : 0, bg: channels(palette.bg), wet: channels(palette.wet) }, dt);
    root.dataset.pond = "";
    last = now;
    if (home && !reduced) wake(); else last = 0;
  }

  function wake() {
    if (ready && !over && !frame) frame = requestAnimationFrame(draw);
  }

  function end() {
    over = true;
    stop.abort();
    cancelAnimationFrame(frame);
    delete root.dataset.pond;
  }

  const listen = <K extends keyof WindowEventMap>(name: K, heard: (event: WindowEventMap[K]) => void) => addEventListener(name, heard, { signal: stop.signal, passive: true });
  canvas.addEventListener("webglcontextlost", end, { signal: stop.signal });
  listen("resize", () => {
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
  document.fonts.load(`800 100px ${getComputedStyle(document.body).fontFamily}`).catch(() => {}).then(() => { ready = true; wake(); });

  return {
    enter({ path }) { home = path === "/"; wake(); },
    leave() {},
    repaint() { palette = readPalette(); wake(); },
    destroy() { end(); surface.destroy(); },
  };
}
