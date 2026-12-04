import Link from "next/link";
import React from "react";
import ThemeSwitcher from "./ThemeSwitcher";

const links = [
  { href: "/rules", label: "Rules" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

// Small footer for every page except the game table.
const SiteFooter = ({ className = "" }) => (
  <footer className={`flex flex-col items-center gap-4 text-xs text-fg-subtle ${className}`}>
    <ThemeSwitcher />
    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
      {links.map((l) => (
        <Link key={l.href} href={l.href} className="transition hover:text-fg">
          {l.label}
        </Link>
      ))}
      <span>© {new Date().getFullYear()} Presidents</span>
    </div>
  </footer>
);

export default SiteFooter;
