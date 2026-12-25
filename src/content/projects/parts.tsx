import type { ReactNode } from "react";

// The two small lists the write-ups share: a few decisions, each with a heading, and what a project was built with.
export function Decisions({ items }: { items: [string, ReactNode][] }) {
  return (
    <div className={items.length === 4 ? "decisions four" : "decisions"}>
      {items.map(([name, text]) => (
        <section key={name}>
          <h3>{name}</h3>
          <p>{text}</p>
        </section>
      ))}
    </div>
  );
}

export const Stack = ({ items }: { items: string[] }) => <p>{items.join(", ")}</p>;
