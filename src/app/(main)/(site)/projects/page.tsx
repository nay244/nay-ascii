import type { Metadata } from "next";
import Link from "next/link";
import { Entry } from "@/components/Entry";
import { ProjectTabs } from "@/components/ProjectTabs";
import { PROJECTS, type Kind } from "@/content/projects";
import "./projects.css";

export const metadata: Metadata = { title: "Projects" };

function Entries({ kind }: { kind: Kind }) {
  return PROJECTS.filter((p) => p.kind === kind).map((p) => (
    <Entry key={p.slug} title={p.title} figure={p.figure}>
      <p>{p.sum}</p>
      <p className="soft">{p.stack.join(", ")}</p>
      <p className="links">{p.links.map(({ text, href }) => <Link key={href} href={href}>{text}</Link>)}</p>
    </Entry>
  ));
}

export default function Projects() {
  return (
    <div className="page-projects">
      <h1>Projects</h1>
      <p className="lede">Selected work and personal builds.</p>
      <ProjectTabs professional={<Entries kind="professional" />} personal={<Entries kind="personal" />} />
    </div>
  );
}
