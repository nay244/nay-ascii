"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./ThemeToggle";

const LINKS = [
  { label: "projects", href: "/projects" },
  { label: "blog", href: "/blog" },
  { label: "career", href: "/career" },
];

// A section stays marked on its inner pages: /projects/azure/ is still projects.
function isCurrent(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Nav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main">
      {LINKS.map(({ label, href }) => (
        <Link key={href} href={href} aria-current={isCurrent(pathname, href) ? "page" : undefined}>
          {label}
        </Link>
      ))}
      <ThemeToggle />
    </nav>
  );
}
