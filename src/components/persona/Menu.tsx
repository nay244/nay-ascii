"use client";

import { useState, type KeyboardEvent } from "react";
import { BASE_PATH } from "@/lib/base";
import type { Stop } from "@/lib/scene/shots";
import { lookAt } from "./Scene";

const STOPS: { name: string; stop: Stop; key: string }[] = [
  { name: "Projects", stop: "projects", key: "P" },
  { name: "Blog", stop: "blog", key: "B" },
  { name: "Career", stop: "career", key: "C" },
];

// One stop is always picked, and the camera leans toward it; the arrow keys move the pick.
export function Menu() {
  const [picked, setPicked] = useState(0);

  function pick(i: number) {
    if (i === picked) return;
    setPicked(i);
    lookAt(STOPS[i].stop);
  }
  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const links = event.currentTarget.querySelectorAll("a");
    links[(picked + step + links.length) % links.length].focus();
  }

  return (
    <nav className="menu" aria-label="Main" onKeyDown={onKeyDown}>
      <ul>
        {STOPS.map(({ name, stop, key }, i) => (
          <li key={stop}>
            <a href={`${BASE_PATH}/${stop}/`} className={i === picked ? "on" : undefined} onMouseEnter={() => pick(i)} onFocus={() => pick(i)} data-gate-to={stop} data-key={key} aria-keyshortcuts={key}>
              <span>{name}</span>
              <i style={{ mask: `var(--sign-${stop}) center / contain no-repeat` }} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
