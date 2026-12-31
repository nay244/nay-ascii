import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";
import { BASE_PATH } from "../../src/lib/base.ts";

const OUT = join(import.meta.dirname, "..", "..", "out");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".txt": "text/plain; charset=utf-8", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2",
};

export type View = { width: number; height: number; theme?: "dark" | "light"; reduced?: boolean; js?: boolean };
export type Tab = {
  eval<T>(expression: string): Promise<T>;
  until(expression: string, ms?: number): Promise<void>;
  shot(file?: string): Promise<Buffer>;
  send(method: string, params?: object): Promise<any>;
  errors: string[];
  close(): Promise<void>;
  [Symbol.asyncDispose](): Promise<void>;
};

const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

// Serves out/ the way the host does: a folder's index.html, and 404.html for anything missing.
function serveOut() {
  const server = createServer((request, response) => {
    let path = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname);
    if (BASE_PATH && path.startsWith(BASE_PATH)) path = path.slice(BASE_PATH.length) || "/";
    let file = join(OUT, path);
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
    const found = file.startsWith(OUT) && existsSync(file);
    if (!found) file = join(OUT, "404.html");
    response.writeHead(found ? 200 : 404, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    response.end(readFileSync(file));
  });
  return new Promise<{ port: number; close(): void }>((done) => {
    server.listen(0, "127.0.0.1", () => done({
      port: (server.address() as { port: number }).port,
      close() { server.close(); server.closeAllConnections(); },
    }));
  });
}

// One headless Chrome with its own empty profile, driven over the DevTools protocol.
async function startChrome(webgl: boolean) {
  const profile = mkdtempSync(join(tmpdir(), "portfolio-chrome-"));
  const child = spawn(CHROME, [
    "--headless=new", `--user-data-dir=${profile}`, "--remote-debugging-port=0", "--no-first-run", "--hide-scrollbars",
    "--disable-renderer-backgrounding", "--disable-background-timer-throttling", "--disable-backgrounding-occluded-windows",
    ...(webgl ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : ["--disable-3d-apis"]),
    "about:blank",
  ], { stdio: "ignore" });
  const gone = new Promise<void>((done) => child.once("exit", () => done()));

  const portFile = join(profile, "DevToolsActivePort");
  for (let i = 0; i < 100 && !(existsSync(portFile) && readFileSync(portFile, "utf8").includes("\n")); i++) await wait(100);
  const [port, path] = readFileSync(portFile, "utf8").trim().split("\n");
  const socket = new WebSocket(`ws://127.0.0.1:${port}${path}`);
  await new Promise((done, fail) => { socket.onopen = done; socket.onerror = fail; });

  let last = 0;
  const waiting = new Map<number, { done(value: any): void; fail(error: Error): void }>();
  const listeners = new Map<string, (method: string, params: any) => void>();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(String(data)), call = waiting.get(message.id);
    if (call) {
      waiting.delete(message.id);
      if (message.error) call.fail(new Error(message.error.message)); else call.done(message.result);
    } else if (message.sessionId) listeners.get(message.sessionId)?.(message.method, message.params);
  };
  const send = (method: string, params: object = {}, sessionId?: string) => new Promise<any>((done, fail) => {
    waiting.set(++last, { done, fail });
    socket.send(JSON.stringify({ id: last, method, params, sessionId }));
  });
  return {
    send,
    listeners,
    async close() {
      socket.close();
      child.kill();
      await gone;
      rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    },
  };
}

export async function openSite({ webgl = true }: { webgl?: boolean } = {}) {
  const [server, chrome] = await Promise.all([serveOut(), startChrome(webgl)]);

  // Opens a page in a tab with nothing saved from any other, and returns once it has loaded and its links work.
  async function open(route: string, { width, height, theme = "dark", reduced = false, js = true }: View): Promise<Tab> {
    const { browserContextId } = await chrome.send("Target.createBrowserContext");
    const { targetId } = await chrome.send("Target.createTarget", { url: "about:blank", browserContextId });
    const { sessionId } = await chrome.send("Target.attachToTarget", { targetId, flatten: true });
    const send = (method: string, params?: object) => chrome.send(method, params, sessionId);
    const errors: string[] = [];
    let loaded = () => {};
    const load = new Promise<void>((done) => { loaded = done; });
    chrome.listeners.set(sessionId, (method, params) => {
      if (method === "Page.loadEventFired") loaded();
      if (method === "Runtime.exceptionThrown") errors.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text);
      if (method === "Runtime.consoleAPICalled" && params.type === "error") errors.push(params.args.map((a: any) => a.value ?? a.description).join(" "));
      if (method === "Log.entryAdded" && params.entry.level === "error") errors.push(`${params.entry.text} ${params.entry.url ?? ""}`);
    });

    const tab: Tab = {
      errors,
      send,
      async eval(expression) {
        const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
        if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
        return result.value;
      },
      async until(expression, ms = 20000) {
        const end = performance.now() + ms;
        // Asked just as one page gives way to the next, Chrome answers with an error. That only means not yet.
        const now = () => tab.eval(`Boolean(${expression})`).catch((error: Error) => {
          if (error.message !== "Inspected target navigated or closed") throw error;
          return false;
        });
        while (!(await now())) {
          if (performance.now() > end) throw new Error(`still not true after ${ms}ms: ${expression}`);
          await wait(25);
        }
      },
      async shot(file) {
        const picture = Buffer.from((await send("Page.captureScreenshot")).data, "base64");
        if (file) writeFileSync(file, picture);
        return picture;
      },
      async close() {
        chrome.listeners.delete(sessionId);
        await chrome.send("Target.disposeBrowserContext", { browserContextId });
      },
      [Symbol.asyncDispose]: () => tab.close(),
    };

    await Promise.all([send("Page.enable"), send("Runtime.enable"), send("Log.enable")]);
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 500 });
    await send("Emulation.setEmulatedMedia", { features: [
      { name: "prefers-color-scheme", value: theme },
      { name: "prefers-reduced-motion", value: reduced ? "reduce" : "no-preference" },
    ] });
    if (!js) await send("Emulation.setScriptExecutionDisabled", { value: true });
    await send("Page.navigate", { url: `http://127.0.0.1:${server.port}${BASE_PATH}${route}` });
    await load;
    if (js) await tab.until("Object.keys(document.querySelector('header nav a, .menu a') ?? {}).some((key) => key.startsWith('__react'))");
    return tab;
  }

  return { open, async close() { await chrome.close(); server.close(); } };
}
