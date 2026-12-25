import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FIGURES } from "@/components/figures";
import { SERIES } from "@/content/blog";
import type { NoteEntry, Series as SeriesData } from "@/content/blog";
import { pageMeta } from "@/lib/meta";
import { splitTitle } from "@/lib/notes";
import "./series.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return SERIES.map((s) => ({ series: s.id }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[series]">): Promise<Metadata> {
  const { series } = await params;
  const s = SERIES.find((x) => x.id === series);
  return s ? pageMeta(s.title, s.sum) : {};
}

const pad = (i: number) => String(i + 1).padStart(2, "0");
const noteHref = (s: SeriesData, n: NoteEntry) => `/blog/${s.id}/${n.slug}`;

// A long series lists titles only, in two columns that read down and then across. `from` is the number of the first note.
function TitleRows({ series, notes, from }: { series: SeriesData; notes: NoteEntry[]; from: number }) {
  return (
    <ul className="titles">
      {notes.map((n, i) => (
        <li key={n.slug}>
          <Link href={noteHref(series, n)} prefetch={false}>
            <span className="num">{pad(from + i)}</span>
            <span>{n.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// A short series lists one column with each note's one-line summary. A course code, as in "D204 · Data Cleaning", takes the place of the number.
function FullRows({ series }: { series: SeriesData }) {
  return (
    <ul className={series.notes.some((n) => splitTitle(n.title).code) ? "full coded" : "full"}>
      {series.notes.map((n, i) => {
        const { code, name } = splitTitle(n.title);
        return (
          <li key={n.slug}>
            <Link href={noteHref(series, n)}>
              <span className="num">{code ?? pad(i)}</span>
              <span className="name">{name}</span>
              <span className="sum">{n.sum}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default async function SeriesPage({ params }: PageProps<"/blog/[series]">) {
  const { series: id } = await params;
  const s = SERIES.find((x) => x.id === id);
  if (!s) notFound();
  const Figure = FIGURES[s.figure];

  let from = 0;
  const groups = (s.groups ?? []).map(([name, count]) => {
    const group = { name, count, from };
    from += count;
    return group;
  });

  return (
    <div className="page-series">
      <Link className="back" href="/blog">Back to Blog</Link>
      <div className="top">
        <div>
          <h1>{s.title}</h1>
          <p className="lede">{s.sum}</p>
          <p className="soft">{s.notes.length} notes</p>
          {s.source && (
            <p className="soft">
              All notes here were written by {s.source.author}: <a href={s.source.url}>{s.source.name} ↗</a>
            </p>
          )}
        </div>
        <Figure />
      </div>
      {s.groups ? (
        groups.map((g) => (
          <section key={g.name}>
            <h2>{g.name}</h2>
            <TitleRows series={s} notes={s.notes.slice(g.from, g.from + g.count)} from={g.from} />
          </section>
        ))
      ) : (
        <section>
          <h2>notes</h2>
          <FullRows series={s} />
        </section>
      )}
    </div>
  );
}
