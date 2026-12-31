import type { ReactNode } from "react";
import { Gate } from "@/components/Gate";
import { GATE_SCRIPT } from "@/lib/gate";
import { SITE_META } from "@/lib/meta";

export const metadata = SITE_META;

// Home's other look has a root layout of its own, so nothing of the main look loads here and nothing here loads there.
export default function PersonaLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: GATE_SCRIPT }} />
      </head>
      <body>
        {children}
        <Gate />
      </body>
    </html>
  );
}
