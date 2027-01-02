import Link from "next/link";
import type { ReactNode } from "react";
import type { Stop } from "@/lib/scene/shots";
import { Leave } from "./Leave";
import { Mark } from "./Mark";
import "./page.css";

const PAGES: { name: string; stop: Stop }[] = [{ name: "Projects", stop: "projects" }, { name: "Blog", stop: "blog" }, { name: "Career", stop: "career" }];

// A garden page: the way to the others, the page's name on the piece that was picked from the menu, and what the page holds.
// "Change back" leads to the same page in the main look.
export function Page({ at, lede, children }: { at: Stop; lede?: string; children: ReactNode }) {
  const { name } = PAGES.find(({ stop }) => stop === at)!;
  return (
    <>
      <header className="bar">
        <Link className="slab" href="/persona/" aria-label="Home"><Mark /></Link>
        <nav aria-label="Main">
          {PAGES.map((page) => <Link key={page.stop} className="slab" href={`/persona/${page.stop}/`} aria-current={page.stop === at ? "page" : undefined}>{page.name}</Link>)}
        </nav>
        <Leave className="slab" to={`/${at}/`} sign={at}>Change back</Leave>
      </header>
      <main className={`page page-${at}`}>
        <div className="head">
          <div className="title">
            <h1 className="cut" data-t={name}>{name}</h1>
            <i style={{ mask: `var(--sign-${at}) center / contain no-repeat` }} aria-hidden="true" />
          </div>
          {lede && <p className="lede">{lede}</p>}
        </div>
        <div className="body">{children}</div>
      </main>
    </>
  );
}
