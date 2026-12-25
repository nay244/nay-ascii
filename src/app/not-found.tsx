import type { Metadata } from "next";
import Link from "next/link";
import "./not-found.css";

export const metadata: Metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <main className="page-404">
      <h1>Page not found</h1>
      <p className="lede">There&apos;s nothing at this address.</p>
      <p><Link href="/">Go to the home page</Link></p>
    </main>
  );
}
