import type { Metadata } from "next";
import Link from "next/link";
import { Entry } from "@/components/Entry";
import { NoteList } from "@/components/NoteList";
import { POSTS, SERIES } from "@/content/blog";
import "./blog.css";

export const metadata: Metadata = { title: "Blog" };

const [japan] = POSTS;

export default function Blog() {
  return (
    <div className="page-blog">
      <h1>Blog</h1>
      <p className="lede">Less techy, more fun. Writing on learning, travel and life, plus the notes I keep while studying.</p>
      {/* A shorter title and summary than the post's own. */}
      <Entry title="Japan, 2023" href={japan.href} figure={japan.figure}>
        <p>More than two years of talking and planning, then 15 days, 31 konbini visits and about $2,750 all in.</p>
        <p className="soft">October 22 to November 5, 2023</p>
        <Link href={japan.href}>Read the post</Link>
      </Entry>
      {SERIES.map((s) => (
        <Entry key={s.id} title={s.title} href={`/blog/${s.id}`} figure={s.figure}>
          <p>{s.sum}</p>
          <NoteList series={s.id} summary={`${s.notes.length} notes`}>
            <ul>
              {/* Not prefetched: opening a list would fetch every note on it. */}
              {s.notes.map((n) => <li key={n.slug}><Link href={`/blog/${s.id}/${n.slug}`} prefetch={false}>{n.title}</Link></li>)}
            </ul>
          </NoteList>
        </Entry>
      ))}
    </div>
  );
}
