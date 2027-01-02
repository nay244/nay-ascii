import type { Metadata } from "next";
import { Keep } from "@/components/Keep";
import { Entry } from "@/components/persona/Entry";
import { GardenTabs } from "@/components/persona/GardenTabs";
import { Leave } from "@/components/persona/Leave";
import { Page } from "@/components/persona/Page";
import { PROJECTS, type Kind } from "@/content/projects";
import "./projects.css";

export const metadata: Metadata = { title: "Projects" };

function Entries({ kind }: { kind: Kind }) {
  return (
    <div className="entries">
      {PROJECTS.filter((p) => p.kind === kind).map((p) => (
        <Entry key={p.slug} title={<Keep>{p.title}</Keep>} figure={p.figure}>
          <p>{p.sum}</p>
          <p className="soft">{p.stack.join(", ")}</p>
          <p className="links">{p.links.map(({ text, href }) => <Leave key={href} className="slab" to={href} sign="projects">{text}</Leave>)}</p>
        </Entry>
      ))}
    </div>
  );
}

export default function GardenProjects() {
  return (
    <Page at="projects" lede="Selected work and personal builds.">
      <GardenTabs professional={<Entries kind="professional" />} personal={<Entries kind="personal" />} />
    </Page>
  );
}
