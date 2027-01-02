"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { LEAF } from "@/lib/scene/leaf";
import type { Place, Stop } from "@/lib/scene/shots";
import { createStage, type Stage } from "@/lib/scene/stage";

let stage: Stage | null = null;

// A gust through the leaves.
export function gust() {
  for (const blowing of document.querySelector(".leaves")?.getAnimations({ subtree: true }) ?? []) {
    blowing.updatePlaybackRate(4);
    setTimeout(() => blowing.updatePlaybackRate(1), 420);
  }
}

// Leans toward a stop on Home's menu.
export function lookAt(stop: Stop) {
  stage?.look(stop);
  gust();
}

const placeOf = (pathname: string) => (pathname.split("/")[2] || "home") as Place;

const OUTLINE = `M${LEAF.map(([x, y]) => `${x.toFixed(2)} ${(-y).toFixed(2)}`).join("L")}Z`;
// Where each leaf starts across the window, its size, how long it takes to cross and how far through that it is already.
const LEAVES = [[46, 40, 15, 4], [66, 62, 11, 7], [82, 36, 17, 12], [96, 72, 10, 3], [106, 46, 13, 6], [118, 34, 18, 9], [130, 56, 12, 8], [142, 42, 16, 11], [154, 64, 11, 5], [166, 38, 14, 10]];

// The garden, and leaves blowing over it. It stays as the pages change, and the camera goes to each one's spot. Without WebGL
// the canvas stays hidden and the pages stand on plain Maple.
export function Scene() {
  const canvas = useRef<HTMLCanvasElement>(null), place = placeOf(usePathname()), at = useRef(place);
  useLayoutEffect(() => {
    if (!canvas.current) return;
    const made = createStage(canvas.current, { reduced: matchMedia("(prefers-reduced-motion: reduce)").matches, place: at.current });
    stage = made;
    return () => {
      made?.destroy();
      stage = null;
    };
  }, []);
  useLayoutEffect(() => {
    if (at.current === place) return;
    at.current = place;
    stage?.go(place);
    gust();
  }, [place]);
  return (
    <>
      <canvas className="scene" ref={canvas} aria-hidden="true" />
      <div className="leaves" aria-hidden="true">
        {LEAVES.map(([left, size, lasts, gone], i) => (
          <svg key={left} viewBox="-1.1 -1.1 2.2 2.2" width={size} height={size} fill={`var(--${["paper", "deep", "paper", "go"][i % 4]})`}
            style={{ left: `${left}%`, animationDuration: `${lasts}s, ${(lasts / 5).toFixed(1)}s`, animationDelay: `-${gone}s` }}>
            <path d={OUTLINE} />
          </svg>
        ))}
      </div>
    </>
  );
}
