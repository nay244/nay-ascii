import { GeistSerif } from "geist/font/serif/variable";
import type { ReactNode } from "react";
import { GATE_SCRIPT } from "@/lib/gate";
import { THEME_SCRIPT } from "@/lib/theme";
import { Header } from "./Header";
import { Water } from "./Water";
import "@/styles/tokens.css";
import "@/styles/shared.css";
import { Gate } from "./Gate";

// The document every page of the main look sits in, the 404 included.
export function Shell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={GeistSerif.variable} suppressHydrationWarning>
      {/* The two root layouts render this as their own. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT + ";" + GATE_SCRIPT }} />
      </head>
      <body>
        <Water />
        <Header />
        {children}
        <Gate />
      </body>
    </html>
  );
}
