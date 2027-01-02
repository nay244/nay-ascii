import type { Metadata } from "next";
import { Leave } from "@/components/persona/Leave";
import { Page } from "@/components/persona/Page";
import { CERTS, ENTRIES, SKILLS, type Point } from "@/content/career";
import "./career.css";

export const metadata: Metadata = { title: "Career" };

const work = ENTRIES.filter((e) => e.kind === "work");
const edu = ENTRIES.filter((e) => e.kind === "edu");

function PointText({ point }: { point: Point }) {
  if (typeof point === "string") return point;
  return <>{point.before}<Leave to={point.link.href} sign="projects">{point.link.text}</Leave>{point.after}</>;
}

export default function GardenCareer() {
  return (
    <Page at="career">
      <section className="jobs">
        <h2>Experience</h2>
        {work.map((e) => (
          <article key={e.title}>
            <h3>{e.title}</h3>
            <p className="when">{e.dates}</p>
            <p className="org">{e.place ? `${e.org}, ${e.place}` : e.org}</p>
            <ul>{e.points?.map((point, i) => <li key={i}><PointText point={point} /></li>)}</ul>
          </article>
        ))}
      </section>
      <div className="more">
        {SKILLS.map(({ label, text }) => <section key={label}><h2>{label}</h2><p>{text}</p></section>)}
        <section>
          <h2>Education</h2>
          <ul>{edu.map((e) => <li key={e.title}>{e.title}<small>{`${e.org}, ${e.dates}`}</small></li>)}</ul>
        </section>
        <section>
          <h2>Certifications</h2>
          <ul>
            {CERTS.map(({ name, date, verify }) => (
              <li key={name}>{name}{date && <small>{date}{verify && <> <a href={verify}>Verify</a></>}</small>}</li>
            ))}
          </ul>
        </section>
        <p className="outside"><a href="https://www.linkedin.com/in/naaay-naing/">LinkedIn</a><a href="https://github.com/nay244/">GitHub</a></p>
      </div>
    </Page>
  );
}
