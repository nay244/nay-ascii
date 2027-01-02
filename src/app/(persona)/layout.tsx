import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Gate } from "@/components/Gate";
import { Scene } from "@/components/persona/Scene";
import { GATE_SCRIPT } from "@/lib/gate";
import { SITE_META } from "@/lib/meta";
import "./garden.css";

// The same words as the main look's pages, so a search should only find those.
export const metadata: Metadata = { ...SITE_META, robots: { index: false } };

// The other look has a root layout of its own, so nothing of the main look loads here and nothing here loads there.
export default function PersonaLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: GATE_SCRIPT }} />
      </head>
      <body>
        <Scene />
        {children}
        <Gate />
      </body>
    </html>
  );
}
