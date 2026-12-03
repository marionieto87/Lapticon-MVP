import Link from "next/link";
import { redirect } from "next/navigation";
import { TabBar, TopTabs, type NavLabels } from "@/components/app/AppNav";
import { Bell } from "@/components/app/Bell";
import { Icon } from "@/components/app/Icon";
import { Popover } from "@/components/app/Popover";
import { LangToggle } from "@/components/LangToggle";
import { getDict } from "@/lib/lang";
import { loadPending } from "@/lib/pending";
import { requireUser } from "@/lib/supabase/server";
import { signOut } from "../login/actions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { t, lang } = await getDict();
  const { supabase, user } = await requireUser();
  if (!user) redirect("/login");
  const fullName = String(user.user_metadata?.full_name ?? "").trim();
  const name = fullName.split(" ")[0];
  const initials = fullName.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
  const { mine } = await loadPending(supabase, user.id, t);

  const l: NavLabels = {
    home: t.nav_home, explore: t.nav_explore, requests: t.app_my_requests, trips: t.app_my_trips,
    new: t.nav_new, newRequest: t.app_new_request, newRequestDesc: t.nav_new_req_desc,
    newTrip: t.app_new_trip, newTripDesc: t.nav_new_trip_desc,
  };

  return (
    <div className="app-shell">
      <a className="skip" href="#main">{t.skip}</a>
      <header className="app-top">
        <div className="wrap app-bar">
          <Link className="logo only-desk" href="/app" aria-label="Lapticon">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="Lapticon" width={600} height={477} />
          </Link>
          <Popover
            className="account"
            label={t.nav_account}
            summary={<span className="avatar">{initials}</span>}
          >
            <div className="menu">
              <b className="menu-name">{fullName || name}</b>
              <Link href="/app/mis-encargos"><Icon name="box" size={20} />{t.app_my_requests}</Link>
              <Link href="/app/viajes"><Icon name="bag" size={20} />{t.app_my_trips}</Link>
              <div className="menu-row"><Icon name="globe" size={20} />{t.nav_lang}<LangToggle lang={lang} /></div>
              <form action={signOut}><button type="submit"><Icon name="out" size={20} />{t.logout}</button></form>
            </div>
          </Popover>
          <span className="hello only-phone">{name ? `${t.hello} ${name}` : t.hello}</span>
          <TopTabs l={l} />
          <Bell items={mine} t={t} lang={lang} />
        </div>
      </header>
      <main id="main" className="container app-main">{children}</main>
      <TabBar l={l} />
    </div>
  );
}
