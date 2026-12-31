"use client";

import { useEffect, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const areOn = () => { try { return localStorage.getItem("keys") !== "off"; } catch { return true; } };
// Hints are drawn by CSS, which reads this off the page.
const mark = () => { document.documentElement.dataset.keys = areOn() ? "on" : "off"; };

// Presses the control whose `data-key` is the letter that was typed. A control declares its key in its markup and nowhere else,
// so what the page shows and what the keyboard does can't disagree. The button turns the whole thing off, for anyone
// whose speech or switch software types letters.
export function Keys() {
  const on = useSyncExternalStore(subscribe, areOn, () => true);

  useEffect(() => {
    mark();
    const press = (event: KeyboardEvent) => {
      if (!areOn() || event.defaultPrevented || event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      const found = document.querySelector<HTMLElement>(`[data-key="${CSS.escape(event.key.toUpperCase())}"]`);
      if (!found) return;
      event.preventDefault();
      found.click();
    };
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  }, []);

  function toggle() {
    try { localStorage.setItem("keys", on ? "off" : "on"); } catch {}
    mark();
    for (const fn of listeners) fn();
  }

  return <button className="slab keys" type="button" aria-pressed={on} onClick={toggle}>Keyboard shortcuts <b>{on ? "on" : "off"}</b></button>;
}
