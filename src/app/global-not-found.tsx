import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/Shell";
import { SITE_META } from "@/lib/meta";
import "./not-found.css";

export const metadata: Metadata = { ...SITE_META, title: "Not found · Nay Naing" };

export default function NotFound() {
  return (
    <Shell>
      <main className="page-404">
        <h1>Page not found</h1>
        <p className="lede">There&apos;s nothing at this address.</p>
        <p><Link href="/">Go to the home page</Link></p>
      </main>
    </Shell>
  );
}
