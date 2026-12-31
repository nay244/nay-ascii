import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Facts } from "@/components/Facts";
import { Keep } from "@/components/Keep";
import { PROJECT_BODIES } from "@/content/projects/bodies";
import { getProject, WRITEUPS } from "@/content/projects";
import { pageMeta } from "@/lib/meta";
import "./project.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return WRITEUPS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  return p ? pageMeta(p.title, p.sum) : {};
}

export default async function Project({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  const Body = PROJECT_BODIES[p.slug];

  return (
    <div className="page-project">
      <Link className="back" href={p.kind === "personal" ? "/projects/?kind=personal" : "/projects"}>All projects</Link>
      <h1><Keep>{p.title}</Keep></h1>
      <p className="big"><Keep>{p.lede}</Keep></p>
      <Facts items={p.facts} />
      <article>
        <Body />
      </article>
    </div>
  );
}
