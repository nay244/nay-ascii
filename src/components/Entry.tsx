import Link from "next/link";
import type { ReactNode } from "react";
import "@/styles/entry.css";
import { FIGURES, type FigureName } from "./figures";

// One project or blog entry: its name, a still picture under it, and the words beside the picture.
export function Entry({ title, href, figure, children }: { title: string; href?: string; figure: FigureName; children: ReactNode }) {
  const Figure = FIGURES[figure];
  return (
    <article className="entry">
      <h2>{href ? <Link href={href}>{title}</Link> : title}</h2>
      <Figure />
      <div>{children}</div>
    </article>
  );
}
