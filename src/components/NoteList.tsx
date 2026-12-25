"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

// A series' notes, folded until asked for. Which lists are open lives in the address, so Back from a note finds its list
// open and the page as tall as it was. Read before the browser paints, and so before it puts the visitor back in place.
export function NoteList({ series, summary, children }: { series: string; summary: string; children: ReactNode }) {
  const list = useRef<HTMLDetailsElement>(null);

  useLayoutEffect(() => {
    if (new URLSearchParams(location.search).getAll("open").includes(series)) list.current!.open = true;
  }, [series]);

  function onToggle() {
    const query = new URLSearchParams(location.search), others = query.getAll("open").filter((id) => id !== series);
    query.delete("open");
    for (const id of list.current!.open ? [...others, series] : others) query.append("open", id);
    const search = query.size ? `?${query}` : "";
    if (search !== location.search) history.replaceState(null, "", location.pathname + search);
  }

  return <details ref={list} onToggle={onToggle}><summary>{summary}</summary>{children}</details>;
}
