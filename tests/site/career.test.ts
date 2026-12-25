import assert from "node:assert/strict";
import test from "node:test";
import { hrefs, page, visibleText } from "./helpers.ts";

test("the career says everything the approved design does", () => {
  const text = visibleText(page("/career"));
  for (const words of [
    "Security Engineer", "IT Analyst", "Jun 2025 to Sep 2026", "Aug 2024 to Jun 2025", "Arlington County Government, Arlington, VA",
    "Ran firewall operations across 16 Palo Alto firewalls and kept them patched against published CVEs.",
    "Moved 213 servers from VMware to Hyper-V with the network, server and application teams, with no production downtime .",
    "Supported the migration to Microsoft Azure, including the hub firewall redesign .",
    "Conducted an organization-wide risk self-assessment on the CISA NCSR framework, with prioritized fixes for leadership.",
    "Resolved hardware, software, connectivity and access issues for more than 3,000 people.",
    "Managed device setup, policy and compliance in Microsoft Intune and Autopilot.",
    "Built a Power BI report on hardware age that supported replacement planning.",
    "Palo Alto firewalls, Prisma Access, Microsoft Sentinel, Defender for Endpoint, Entra ID, Azure, Active Directory, SolarWinds, BlueCat, CISA NCSR, SCADA systems",
    "SQL, Python with NumPy and Pandas, Power BI, Tableau, AWS Redshift, KPI reporting",
    "M.S. Data Analytics Western Governors University, 2023 to 2024", "B.S. Information Technology, Cybersecurity George Mason University, 2018 to 2021",
    "CompTIA Security+ June 2021, valid to June 2027", "Azure Fundamentals (AZ-900)", "AWS Certified Cloud Practitioner",
  ]) assert.ok(text.includes(words), words);
  assert.ok(!text.includes("PowerPoint"));
  assert.ok(!text.includes("to add"));
});

test("it links to both projects it names, to the certificate check and out", () => {
  const links = hrefs(page("/career"));
  for (const l of ["/projects/azure/", "/projects/hyperv/", "https://verify.comptia.org", "https://www.linkedin.com/in/naaay-naing/", "https://github.com/nay244/"]) assert.ok(links.includes(l), l);
});

test("the page has one h1, its title, and marks only the career link as current", () => {
  const html = page("/career");
  assert.match(html, /<title>Career · Nay Naing<\/title>/);
  assert.equal([...html.matchAll(/<h1\b/g)].length, 1);
  assert.equal([...html.matchAll(/aria-current/g)].length, 1);
  const [link] = [...html.matchAll(/<a\b[^>]*aria-current="page"[^>]*>/g)];
  assert.match(link[0], /href="\/career\/"/);
});
