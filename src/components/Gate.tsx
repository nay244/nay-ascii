"use client";

import { useEffect } from "react";
import { arrive, clearGate, goThrough, type Sign } from "@/lib/gate";
import "@/styles/signs.css";
import "@/styles/gate.css";

// Opens the gate a page arrived behind, and shuts it on the way out through any link that carries `data-gate-to`.
// With reduced motion the page just changes.
export function Gate() {
  useEffect(() => {
    const stop = new AbortController(), { signal } = stop;
    const frame = requestAnimationFrame(() => requestAnimationFrame(arrive));
    window.addEventListener("click", (event) => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const a = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[data-gate-to]") : null;
      if (!a || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      event.preventDefault();
      goThrough(a.href, a.dataset.gateTo as Sign);
    }, { capture: true, signal });
    // Back can bring a page out of the browser's memory just as it was left, with its gate shut.
    window.addEventListener("pageshow", ({ persisted }) => { if (persisted) clearGate(); }, { signal });
    return () => { stop.abort(); cancelAnimationFrame(frame); };
  }, []);
  return <div className="gate" aria-hidden="true"><div /><div /></div>;
}
