"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./Icon";
import { Popover } from "./Popover";

export type NavLabels = {
  home: string; explore: string; requests: string; trips: string; requestsShort: string; tripsShort: string;
  new: string; newRequest: string; newRequestDesc: string; newTrip: string; newTripDesc: string;
};

const tabs = (l: NavLabels): { href: string; label: string; short: string; icon: IconName }[] => [
  { href: "/app", label: l.home, short: l.home, icon: "home" },
  { href: "/app/explorar", label: l.explore, short: l.explore, icon: "search" },
  { href: "/app/mis-encargos", label: l.requests, short: l.requestsShort, icon: "box" },
  { href: "/app/viajes", label: l.trips, short: l.tripsShort, icon: "bag" },
];

function isActive(pathname: string, href: string) {
  return href === "/app" ? pathname === "/app" : pathname === href || pathname.startsWith(`${href}/`);
}

function NewOptions({ l }: { l: NavLabels }) {
  return (
    <div className="new-menu" role="menu">
      <Link role="menuitem" href="/app/encargos/nuevo">
        <span className="ico"><Icon name="box" /></span>
        <span><b>{l.newRequest}</b><small>{l.newRequestDesc}</small></span>
      </Link>
      <Link role="menuitem" href="/app/viajes/nuevo">
        <span className="ico"><Icon name="bag" /></span>
        <span><b>{l.newTrip}</b><small>{l.newTripDesc}</small></span>
      </Link>
    </div>
  );
}

/** Desktop: tabs in the top bar plus the "Nuevo" button. */
export function TopTabs({ l }: { l: NavLabels }) {
  const pathname = usePathname();
  return (
    <>
      <nav className="top-tabs" aria-label="Lapticon">
        {tabs(l).map((tab) => (
          <Link key={tab.href} href={tab.href} aria-current={isActive(pathname, tab.href) ? "page" : undefined}>
            {tab.label}
          </Link>
        ))}
      </nav>
      <Popover className="top-new" label={l.new} summary={<span className="btn btn-main btn-sm"><Icon name="plus" size={18} />{l.new}</span>}>
        <NewOptions l={l} />
      </Popover>
    </>
  );
}

/** Phone: floating bottom bar, five options with the + in the middle. */
export function TabBar({ l }: { l: NavLabels }) {
  const pathname = usePathname();
  const [a, b, c, d] = tabs(l);
  const item = (tab: (typeof a)) => (
    <Link key={tab.href} href={tab.href} aria-current={isActive(pathname, tab.href) ? "page" : undefined} aria-label={tab.label}>
      <Icon name={tab.icon} />
      <span>{tab.short}</span>
    </Link>
  );
  return (
    <nav className="tabbar" aria-label="Lapticon">
      {item(a)}
      {item(b)}
      <Popover className="tab-new" label={l.new} summary={<span className="plus"><Icon name="plus" size={26} /></span>}>
        <NewOptions l={l} />
      </Popover>
      {item(c)}
      {item(d)}
    </nav>
  );
}
