import type { Metadata } from "next";

const DESCRIPTION = "Security Engineer / Data Analyst, passionate about building the future for the people.";

// What every page starts from. Each root layout exports it.
export const SITE_META: Metadata = {
  metadataBase: new URL("https://naaay.dev/"),
  title: { default: "Nay Naing", template: "%s · Nay Naing" },
  description: DESCRIPTION,
  openGraph: { title: "Nay Naing", description: DESCRIPTION, siteName: "Nay Naing", type: "website" },
};

// A page's own title and description for search results and link previews. Next doesn't merge `openGraph`
// from the layout into a page that sets its own, so the page repeats the layout's site name and type.
export function pageMeta(title: string | undefined, description: string): Metadata {
  return { title, description, openGraph: { title, description, siteName: "Nay Naing", type: "website" } };
}
