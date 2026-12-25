"use client";

import { toggleTheme } from "@/lib/theme";

// The icon is one disc, and CSS shades it to a moon at night, so the server's page and the browser's
// agree whatever the visitor has chosen.
export function ThemeToggle() {
  return <button className="toggle" type="button" aria-label="Switch between dark and light" onClick={() => toggleTheme()}><i /></button>;
}
