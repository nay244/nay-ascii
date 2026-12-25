import type { ReactNode } from "react";
import type { FigureName } from ".";
import "@/styles/figures.css";

// The pieces every still picture is drawn from. Colours come from the page, in figures.css.
export function Fig({ name, className = "", lang, children }: { name: FigureName; className?: string; lang?: string; children: ReactNode }) {
  return <figure className={`fig ${className}`.trim()} data-figure={name} lang={lang}>{children}</figure>;
}

export function Drawing({ name, label, height = 400, children }: { name: FigureName; label: string; height?: number; children: ReactNode }) {
  return <Fig name={name}><svg viewBox={`0 0 640 ${height}`} role="img" aria-label={label}>{children}</svg></Fig>;
}

export function T({ x, y, className, anchor = "middle", children }: { x: number; y: number; className?: string; anchor?: "start" | "middle" | "end"; children: ReactNode }) {
  return <text x={x} y={y} className={className} textAnchor={anchor}>{children}</text>;
}

export function Box({ x, y, w, h, hot, children }: { x: number; y: number; w: number; h: number; hot?: boolean; children?: ReactNode }) {
  return (
    <>
      <rect x={x} y={y} width={w} height={h} rx="8" className={hot ? "hot" : undefined} />
      {children && <T x={x + w / 2} y={y + h / 2 + 6} className={hot ? "on" : undefined}>{children}</T>}
    </>
  );
}

export const Line = ({ d, className }: { d: string; className?: string }) => <path d={d} className={className} />;
