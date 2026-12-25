import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Contents } from "@/components/Contents";
import { SERIES } from "@/content/blog";
import type { Series } from "@/content/blog";
import { pageMeta } from "@/lib/meta";
import { getNote, hasContents, splitTitle } from "@/lib/notes";
import "./note.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return SERIES.flatMap((s) => s.notes.map((n) => ({ series: s.id, note: n.slug })));
}

export async function generateMetadata({ params }: PageProps<"/blog/[series]/[note]">): Promise<Metadata> {
  const { series, note } = await params;
  const s = SERIES.find((x) => x.id === series);
  const entry = s?.notes.find((n) => n.slug === note);
  return s && entry ? pageMeta(splitTitle(entry.title).name, s.sum) : {};
}

const noteHref = (s: Series, i: number) => `/blog/${s.id}/${s.notes[i].slug}`;

// Which group a note falls in, for a series that has them.
function groupOf(s: Series, i: number): string | undefined {
  let end = 0;
  return s.groups?.find(([, count]) => i < (end += count))?.[0];
}

export default async function NotePage({ params }: PageProps<"/blog/[series]/[note]">) {
  const { series: id, note: slug } = await params;
  const s = SERIES.find((x) => x.id === id);
  const at = s?.notes.findIndex((n) => n.slug === slug) ?? -1;
  if (!s || at < 0) notFound();

  const { html, toc, words } = getNote(s.id, slug);
  const { code, name } = splitTitle(s.notes[at].title);
  // "WGU · M.S. Data Analytics" is the WGU series; the name stands for it in the back link and the pager.
  const seriesName = splitTitle(s.title).code ?? s.title;
  const seriesHref = `/blog/${s.id}`;
  // "Note 6 of 38, writing system", or "D204, note 1 of 11" where a course code leads.
  const place = `ote ${at + 1} of ${s.notes.length}`;
  const where = [code ? `${code}, n${place}` : `N${place}`, groupOf(s, at)].filter(Boolean).join(", ");
  const long = hasContents(toc, words);
  const prev = at > 0 ? splitTitle(s.notes[at - 1].title).name : null;
  const next = at < s.notes.length - 1 ? splitTitle(s.notes[at + 1].title).name : null;

  return (
    <div className="page-note">
      <Link className="back" href={seriesHref}>Back to {seriesName}</Link>
      <p className="soft where">{where}</p>
      <h1>{name}</h1>
      {s.source && (
        <p className="soft credit">
          Written by {s.source.author}, from <a href={s.source.url}>{s.source.name} ↗</a>
        </p>
      )}
      <div className={long ? "read has-toc" : "read"}>
        {long && <Contents toc={toc} />}
        <article className="prose" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
      <nav className="pager" aria-label="More notes">
        {prev !== null ? (
          <Link href={noteHref(s, at - 1)}><small>← previous</small>{prev}</Link>
        ) : (
          <Link href={seriesHref}><small>← back to the series</small>{seriesName}</Link>
        )}
        {next !== null ? (
          <Link href={noteHref(s, at + 1)}><small>next →</small>{next}</Link>
        ) : (
          <Link href={seriesHref}><small>end of the series →</small>all {seriesName} notes</Link>
        )}
      </nav>
    </div>
  );
}
