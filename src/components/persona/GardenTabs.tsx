"use client";

import type { ReactNode } from "react";
import { KindTabs } from "@/components/KindTabs";
import type { Kind } from "@/content/projects";
import { gust } from "./Scene";

export function GardenTabs(groups: Record<Kind, ReactNode>) {
  return <KindTabs {...groups} onSwap={gust} />;
}
