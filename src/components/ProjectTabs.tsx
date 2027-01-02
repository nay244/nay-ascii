"use client";

import type { ReactNode } from "react";
import { KindTabs } from "@/components/KindTabs";
import { leaveWords, swapWords } from "@/components/Water";
import type { Kind } from "@/content/projects";

// The dots carry one tab's words to the other's, as they do between pages.
const swap = () => swapWords("[role=tabpanel]:not([hidden])");

export function ProjectTabs(groups: Record<Kind, ReactNode>) {
  return <KindTabs {...groups} onLeave={leaveWords} onSwap={swap} />;
}
