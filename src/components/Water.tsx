"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { createStage, type Stage } from "@/lib/pond/stage";
import { onThemeChange } from "@/lib/theme";
import "./water.css";

// The water behind every page. It sits in the root layout, so it outlives any one page. Where the browser
// can't draw it, the canvas stays hidden and the pages read as they are.
export function Water() {
  const canvas = useRef<HTMLCanvasElement>(null), stage = useRef<Stage | null>(null), path = usePathname();

  useLayoutEffect(() => {
    if (!canvas.current) return;
    const made = createStage(canvas.current, { reduced: matchMedia("(prefers-reduced-motion: reduce)").matches });
    stage.current = made;
    const stopWatching = onThemeChange(() => made?.repaint());
    return () => {
      stopWatching();
      made?.destroy();
      stage.current = null;
    };
  }, []);

  // After the one above, so there's a stage to enter.
  useLayoutEffect(() => {
    stage.current?.enter({ path });
    // The words have to be read while they're still on the page. On Back and Forward, React may replace them as soon as Next's own
    // listener returns, and listeners that capture run first.
    const leave = () => stage.current?.leave(path);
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
