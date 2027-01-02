"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import type { Kind } from "@/content/projects";

type Groups = Record<Kind, ReactNode>;
const TABS: { kind: Kind; name: string }[] = [{ kind: "professional", name: "Professional" }, { kind: "personal", name: "Personal" }];

function Tabs({ open, groups, onPick }: { open: Kind; groups: Groups; onPick?: (kind: Kind) => void }) {
  const list = useRef<HTMLDivElement>(null);

  function onKeyDown(event: KeyboardEvent) {
    const at = TABS.findIndex(({ kind }) => kind === open), last = TABS.length - 1;
    const to = { ArrowRight: at === last ? 0 : at + 1, ArrowLeft: at === 0 ? last : at - 1, Home: 0, End: last }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    onPick?.(TABS[to].kind);
    (list.current?.children[to] as HTMLElement).focus();
  }

  return (
    <>
      <div className="kinds" role="tablist" aria-label="Projects" ref={list} onKeyDown={onKeyDown}>
        {TABS.map(({ kind, name }) => (
          <button key={kind} type="button" role="tab" id={`tab-${kind}`} aria-controls={`panel-${kind}`} aria-selected={kind === open} tabIndex={kind === open ? 0 : -1} onClick={() => onPick?.(kind)}>
            {name}
          </button>
        ))}
      </div>
      {TABS.map(({ kind }) => <section key={kind} role="tabpanel" id={`panel-${kind}`} aria-labelledby={`tab-${kind}`} hidden={kind !== open}>{groups[kind]}</section>)}
    </>
  );
}

// What a look does as a tab changes: before the groups change places, and after.
type Change = { onLeave?: () => void; onSwap?: () => void };

// The open tab lives in the address, so Home can link to one and Back returns to it.
function AddressedTabs({ groups, onLeave, onSwap }: Change & { groups: Groups }) {
  const open: Kind = useSearchParams().get("kind") === "personal" ? "personal" : "professional";
  const shown = useRef(open);

  useLayoutEffect(() => {
    if (shown.current !== open) onSwap?.();
    shown.current = open;
  }, [open, onSwap]);

  function pick(kind: Kind) {
    if (kind === open) return;
    onLeave?.();
    window.history.replaceState(null, "", window.location.pathname + (kind === "personal" ? "?kind=personal" : ""));
  }

  return <Tabs open={open} groups={groups} onPick={pick} />;
}

// One group of projects at a time. The address isn't known when the page is built, so the HTML holds the fallback:
// both groups, with Professional open. Without JavaScript the tabs can't work, so they go and both groups show.
export function KindTabs({ onLeave, onSwap, ...groups }: Change & Groups) {
  return (
    <>
      <noscript><style>{".kinds { display: none !important; } [role=tabpanel][hidden] { display: block; }"}</style></noscript>
      <Suspense fallback={<Tabs open="professional" groups={groups} />}>
        <AddressedTabs groups={groups} onLeave={onLeave} onSwap={onSwap} />
      </Suspense>
    </>
  );
}
