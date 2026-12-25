"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { createStage, type Stage } from "@/lib/pond/stage";
import { onThemeChange } from "@/lib/theme";
import "./water.css";

let stage: Stage | null = null;

// For a part of a page that changes on its own, such as the project tabs: call the first while the old words are still there,
// and the second before the browser paints the new ones. Both do nothing where there's no water.
export const leaveWords = () => stage?.leave();
export const swapWords = (part: string) => stage?.swap(part);

// The water behind every page. It sits in the root layout, so it outlives any one page. Where the browser
// can't draw it, the canvas stays hidden and the pages read as they are.
export function Water() {
  const canvas = useRef<HTMLCanvasElement>(null), path = usePathname();

  useLayoutEffect(() => {
    if (!canvas.current) return;
    const made = createStage(canvas.current, { reduced: matchMedia("(prefers-reduced-motion: reduce)").matches });
    stage = made;
    const stopWatching = onThemeChange(() => made?.repaint());
    return () => {
      stopWatching();
      made?.destroy();
      stage = null;
    };
  }, []);

  // After the one above, so there's a stage to enter.
  useLayoutEffect(() => {
    stage?.enter({ path });
    // The words have to be read while they're still on the page. On Back and Forward, React may replace them as soon as Next's own
    // listener returns, and listeners that capture run first.
    const leave = () => stage?.leave(path);
    const click = (event: MouseEvent) => { if (event.target instanceof Element && event.target.closest("a[href]")) leave(); };
    document.addEventListener("click", click, { capture: true });
    window.addEventListener("popstate", leave, { capture: true });
    return () => {
      document.removeEventListener("click", click, { capture: true });
      window.removeEventListener("popstate", leave, { capture: true });
    };
  }, [path]);

  return <canvas className="water" ref={canvas} aria-hidden="true" />;
}
