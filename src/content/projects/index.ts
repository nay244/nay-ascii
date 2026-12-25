import type { FigureName } from "../../components/figures/index.ts";

export const TECHCONCEPTS_URL = "https://techconcepts.naaay-naing.workers.dev";

// The projects in the order the Projects page lists them, professional first. One with a lede and facts has its own write-up page.
export type Kind = "professional" | "personal";
export type ProjectMeta = {
  slug: string;
  figure: FigureName;
  title: string;
  kind: Kind;
  sum: string;
  stack: string[];
  links: { text: string; href: string }[];
  lede?: string;
  facts?: [string, string][];
};

export const PROJECTS: ProjectMeta[] = [
  {
    slug: "azure", figure: "azure", title: "Azure Firewall Migration", kind: "professional",
    sum: "Moved an Azure hub's firewalls from an active-passive pair to three active-active firewalls behind one internal load balancer, and cut four zones down to two.",
    stack: ["PAN-OS", "Panorama", "Azure Load Balancer", "NAT Gateway", "ExpressRoute"],
    links: [{ text: "Read the write-up", href: "/projects/azure" }],
    lede: "Redesigned an enterprise hub-and-spoke firewall architecture in Azure, migrating from a 2-node Active-Passive PAN-OS cluster across 4 network zones to a 3-node Active-Active-Active cluster behind an Azure Internal Load Balancer with a unified 2-zone model.",
    facts: [["firewalls", "2 → 3"], ["zones", "4 → 2"], ["spoke next hops", "3 → 1"]],
  },
  {
    slug: "servicenow", figure: "servicenow", title: "ServiceNow Data Pipeline", kind: "professional",
    sum: "A nine-stage pipeline that carries ServiceNow tickets through AWS into Power BI, transforming them with DBT and refreshing the dashboards after every load.",
    stack: ["AppFlow", "Redshift", "EventBridge", "SQS", "Jenkins", "DBT", "Power BI"],
    links: [{ text: "Read the write-up", href: "/projects/servicenow" }],
    lede: "End-to-end data pipeline extracting ServiceNow ITSM records through AWS managed services, transforming via DBT, and delivering live Power BI dashboards, built on a medallion architecture.",
    facts: [["stages", "9"], ["source tables", "4"], ["manual steps", "0"]],
  },
  {
    slug: "hyperv", figure: "hyperv", title: "VMware to Hyper-V Migration", kind: "professional",
    sum: "Migrated 213 servers with the network, server and application teams, before a contract renewal that would have raised VMware prices by over 180%. Zero production downtime, finished in May 2026.",
    stack: ["VMware", "Hyper-V"],
    links: [{ text: "Read the write-up", href: "/projects/hyperv" }],
    lede: "Worked with the network, server and application teams to migrate 213 servers from VMware to Hyper-V, as a cost-reduction and infrastructure modernization initiative. The deadline was November 14, the contract renewal date, when VMware prices would have risen by over 180%. Planned, tested and executed with zero production downtime, and finished in May 2026.",
    facts: [["servers", "213"], ["production downtime", "0"], ["finished", "May 2026"]],
  },
  {
    slug: "calcie", figure: "calcie", title: "Calcie", kind: "personal",
    sum: "An iPhone app that puts food logging, weight tracking and strength workouts in one place. In Coached mode, it suggests new Calorie and macro targets each week from what you eat and how your weight trends. In testing on TestFlight.",
    stack: ["Swift", "SwiftUI", "SwiftData", "HealthKit", "Cloudflare Workers", "Supabase"],
    links: [{ text: "Visit calcie.app", href: "https://calcie.app" }],
  },
  {
    slug: "techconcepts", figure: "techconcepts", title: "TechConcepts", kind: "personal",
    sum: "A free site of short, visual lessons on how technology works. Each one plays a real process step by step, then explains it in plain words, starting with networking.",
    stack: ["Astro", "React", "TypeScript", "Cloudflare Workers"],
    links: [{ text: "Visit TechConcepts", href: TECHCONCEPTS_URL }, { text: "Read the write-up", href: "/projects/techconcepts" }],
    lede: "TechConcepts teaches how technology works by showing it: each lesson plays a real process, such as a laptop asking the network for an address, one step at a time, then explains it in plain words. There's no account and no sign-up. In progress, with the first track, Networking Concepts, at 4 of its 20 lessons.",
    facts: [["lessons ready", "4 of 20"], ["accounts needed", "0"], ["status", "in progress"]],
  },
];

export type Writeup = ProjectMeta & Required<Pick<ProjectMeta, "lede" | "facts">>;
export const WRITEUPS = PROJECTS.filter((p): p is Writeup => p.lede !== undefined && p.facts !== undefined);

export const getProject = (slug: string): Writeup | undefined => WRITEUPS.find((p) => p.slug === slug);
