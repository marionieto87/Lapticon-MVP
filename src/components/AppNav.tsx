"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Item = { href: string; label: string };

// Tabs for the signed-in area. The current one is marked, and on phones the
// two "publish" actions move to a bar pinned to the bottom of the screen.
export function AppNav({ tabs, newTrip, newRequest }: { tabs: Item[]; newTrip: Item; newRequest: Item }) {
  const path = usePathname();
  const current = (href: string) => (href === "/app" ? path === "/app" : path.startsWith(href));
  return (
    <>
      <nav className="app-nav" aria-label="Lapticon">
        <div className="app-tabs">
          {tabs.map((t) => (
            <Link key={t.href} href={t.href} aria-current={current(t.href) ? "page" : undefined}>{t.label}</Link>
          ))}
        </div>
        <div className="app-actions">
          <Link className="btn btn-ghost btn-sm" href={newTrip.href}>{newTrip.label}</Link>
          <Link className="btn btn-main btn-sm" href={newRequest.href}>{newRequest.label}</Link>
        </div>
      </nav>
      <div className="app-dock">
        <Link className="btn btn-ghost" href={newTrip.href}>{newTrip.label}</Link>
        <Link className="btn btn-main" href={newRequest.href}>{newRequest.label}</Link>
      </div>
    </>
  );
}
