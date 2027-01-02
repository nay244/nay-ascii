import type { Metadata } from "next";
import { NoteList } from "@/components/NoteList";
import { Entry } from "@/components/persona/Entry";
import { Leave } from "@/components/persona/Leave";
import { Page } from "@/components/persona/Page";
import { POSTS, SERIES } from "@/content/blog";
import "./blog.css";

export const metadata: Metadata = { title: "Blog" };

const [japan] = POSTS;

export default function GardenBlog() {
  return (
    <Page at="blog" lede="Less techy, more fun. Writing on learning, travel and life, plus the notes I keep while studying.">
      <div className="entries">
        {/* A shorter title and summary than the post's own. */}
        <Entry title={<Leave to={japan.href} sign="blog">Japan, 2023</Leave>} figure={japan.figure}>
          <p>More than two years of talking and planning, then 15 days, 31 konbini visits and about $2,750 all in.</p>
          <p className="soft">October 22 to November 5, 2023</p>
          <p className="links"><Leave className="slab" to={japan.href} sign="blog">Read the post</Leave></p>
        </Entry>
      </div>
      <div className="entries series">
        {SERIES.map((s) => (
          <Entry key={s.id} title={<Leave to={`/blog/${s.id}`} sign="blog">{s.title}</Leave>} figure={s.figure}>
            <p>{s.sum}</p>
            <NoteList series={s.id} summary={`${s.notes.length} notes`}>
              <ul>{s.notes.map((n) => <li key={n.slug}><Leave to={`/blog/${s.id}/${n.slug}`} sign="blog">{n.title}</Leave></li>)}</ul>
            </NoteList>
          </Entry>
        ))}
      </div>
    </Page>
  );
}
