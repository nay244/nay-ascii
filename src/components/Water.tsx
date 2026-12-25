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
  useLayoutEffect(() => { stage.current?.enter({ path }); }, [path]);

  return <canvas className="water" ref={canvas} aria-hidden="true" />;
}
