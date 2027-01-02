"use client";

import { useState } from "react";
import { BASE_PATH } from "@/lib/base";
import type { Stop } from "@/lib/scene/shots";
import { lookAt } from "./Scene";

const STOPS: { name: string; stop: Stop }[] = [
  { name: "Projects", stop: "projects" },
  { name: "Blog", stop: "blog" },
  { name: "Career", stop: "career" },
];

// One stop is always picked, and the camera leans toward it.
export function Menu() {
  const [picked, setPicked] = useState(0);

  function pick(i: number) {
    if (i === picked) return;
    setPicked(i);
    lookAt(STOPS[i].stop);
  }

  return (
    <nav className="menu" aria-label="Main">
      <ul>
        {STOPS.map(({ name, stop }, i) => (
          <li key={stop}>
            <a href={`${BASE_PATH}/${stop}/`} className={i === picked ? "on" : undefined} onMouseEnter={() => pick(i)} onFocus={() => pick(i)} data-gate-to={stop}>
              <span>{name}</span>
              <i style={{ mask: `var(--sign-${stop}) center / contain no-repeat` }} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
