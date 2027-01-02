import type { ReactNode } from "react";
import { FIGURES, type FigureName } from "@/components/figures";
import "./entry.css";

// One project or blog entry: its picture and its words, on two pieces of card that lean into each other.
export function Entry({ title, figure, children }: { title: ReactNode; figure: FigureName; children: ReactNode }) {
  const Figure = FIGURES[figure];
  return (
    <article className="entry">
      <div className="pic"><Figure /></div>
      <div className="say">
        <h2>{title}</h2>
        {children}
      </div>
    </article>
  );
}
