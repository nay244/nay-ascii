"use client";

import { useLayoutEffect, useRef } from "react";
import type { Stop } from "@/lib/scene/shots";
import { createStage, type Stage } from "@/lib/scene/stage";

let stage: Stage | null = null;

export const lookAt = (stop: Stop) => stage?.look(stop);

// The train and its city. Without WebGL the canvas stays hidden and the page stands on plain green.
export function Scene() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    if (!canvas.current) return;
    const made = createStage(canvas.current, { reduced: matchMedia("(prefers-reduced-motion: reduce)").matches });
    stage = made;
    return () => {
      made?.destroy();
      stage = null;
    };
  }, []);
  return <canvas className="scene" ref={canvas} aria-hidden="true" />;
}
