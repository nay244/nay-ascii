import type { ReactNode } from "react";
import { FIGURES, type FigureName } from "./figures";

// A still picture of a process, with its steps in order beneath it.
export function Steps({ figure, caption, steps }: { figure: FigureName; caption: string; steps: { name: string; when: string; children?: ReactNode }[] }) {
  const Figure = FIGURES[figure];
  return (
    <>
      <div className="drawn">
        <Figure />
        <p className="soft">{caption}</p>
      </div>
      <ol className="steps">
        {steps.map(({ name, when, children }) => (
          <li key={name}>
            <h3>{name}</h3>
            <p className="soft">{when}</p>
            {children}
          </li>
        ))}
      </ol>
    </>
  );
}
