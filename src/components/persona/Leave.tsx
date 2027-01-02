import type { ReactNode } from "react";
import { BASE_PATH } from "@/lib/base";
import type { Sign } from "@/lib/gate";

// A link out of the garden. One to a page of the main look goes through the gate, under that page's sign, and is a plain link
// rather than Next's, since the two looks share no styles and the whole page has to change.
export function Leave({ to, sign, className, children }: { to: string; sign: Sign; className?: string; children: ReactNode }) {
  if (!to.startsWith("/")) return <a className={className} href={to}>{children}</a>;
  return <a className={className} href={BASE_PATH + to.replace(/\/?$/, "/")} data-gate-to={sign}>{children}</a>;
}
