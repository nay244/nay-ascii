// From the résumé (Oct 2026), shortened to fit one screen, plus the Security+ dates from nay-quartz and the Hyper-V move.
// The phone number and home city stay off the site.

// A point, or one with a link in the middle of it.
export type Point = string | { before: string; link: { text: string; href: string }; after: string };

export type Entry = {
  kind: "work" | "edu";
  dates: string;
  title: string;
  org: string;
  place?: string;
  points?: Point[];
};

export type Cert = {
  name: string;
  // A certificate without a date shows no date line.
  date?: string;
  // Where to check the certificate. Absent when there is nothing to check.
  verify?: string;
};

export type SkillGroup = { label: string; text: string };

const COUNTY = { org: "Arlington County Government", place: "Arlington, VA" };

// Newest first.
export const ENTRIES: Entry[] = [
  {
    kind: "work", dates: "Jun 2025 to Sep 2026", title: "Security Engineer", ...COUNTY,
    points: [
      "Ran firewall operations across 16 Palo Alto firewalls and kept them patched against published CVEs.",
      { before: "Moved 213 servers from VMware to Hyper-V with the network, server and application teams, with ", link: { text: "no production downtime", href: "/projects/hyperv" }, after: "." },
      { before: "Supported the migration to Microsoft Azure, including the ", link: { text: "hub firewall redesign", href: "/projects/azure" }, after: "." },
      "Conducted an organization-wide risk self-assessment on the CISA NCSR framework, with prioritized fixes for leadership.",
    ],
  },
  {
    kind: "work", dates: "Aug 2024 to Jun 2025", title: "IT Analyst", ...COUNTY,
    points: [
      "Resolved hardware, software, connectivity and access issues for more than 3,000 people.",
      "Managed device setup, policy and compliance in Microsoft Intune and Autopilot.",
      "Built a Power BI report on hardware age that supported replacement planning.",
    ],
  },
  { kind: "edu", dates: "2023 to 2024", title: "M.S. Data Analytics", org: "Western Governors University" },
  { kind: "edu", dates: "2018 to 2021", title: "B.S. Information Technology, Cybersecurity", org: "George Mason University" },
];

export const CERTS: Cert[] = [
  { name: "CompTIA Security+", date: "June 2021, valid to June 2027", verify: "https://verify.comptia.org" },
  { name: "Azure Fundamentals (AZ-900)" },
  { name: "AWS Certified Cloud Practitioner" },
];

export const SKILLS: SkillGroup[] = [
  { label: "Security skills", text: "Palo Alto firewalls, Prisma Access, Microsoft Sentinel, Defender for Endpoint, Entra ID, Azure, Active Directory, SolarWinds, BlueCat, CISA NCSR, SCADA systems" },
  { label: "Data skills", text: "SQL, Python with NumPy and Pandas, Power BI, Tableau, AWS Redshift, KPI reporting" },
];
