import type { Metadata } from "next";
import Link from "next/link";
import { CERTS, ENTRIES, SKILLS } from "@/content/career";
import type { Point } from "@/content/career";
import "./career.css";

export const metadata: Metadata = { title: "Career" };

const work = ENTRIES.filter((e) => e.kind === "work");
const edu = ENTRIES.filter((e) => e.kind === "edu");

function PointText({ point }: { point: Point }) {
  if (typeof point === "string") return point;
  return <>{point.before}<Link href={point.link.href}>{point.link.text}</Link>{point.after}</>;
}

export default function Career() {
  return (
    <div className="page-career">
      <h1>Career</h1>
      <div>
        <section>
          <h2>Experience</h2>
          {work.map((e) => (
            <article key={e.title}>
              <p className="when">{e.dates}</p>
              <div>
                <h3>{e.title}</h3>
                <p className="org">{e.place ? `${e.org}, ${e.place}` : e.org}</p>
                <ul>{e.points?.map((point, i) => <li key={i}><PointText point={point} /></li>)}</ul>
              </div>
            </article>
          ))}
        </section>
        <div className="skills">
          {SKILLS.map(({ label, text }) => <section key={label}><h2>{label}</h2><p>{text}</p></section>)}
        </div>
      </div>
      <aside>
        <section>
          <h2>Education</h2>
          <ul className="plain">{edu.map((e) => <li key={e.title}>{e.title}<small>{`${e.org}, ${e.dates}`}</small></li>)}</ul>
        </section>
        <section>
          <h2>Certifications</h2>
          <ul className="plain">
            {CERTS.map(({ name, date, verify }) => (
              <li key={name}>{name}{date && <small>{date}{verify && <> <a href={verify}>Verify</a></>}</small>}</li>
            ))}
          </ul>
        </section>
        <p className="links"><a href="https://www.linkedin.com/in/naaay-naing/">LinkedIn</a><a href="https://github.com/nay244/">GitHub</a></p>
      </aside>
    </div>
  );
}
