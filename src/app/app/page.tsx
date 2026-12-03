import Link from "next/link";
import { Icon } from "@/components/app/Icon";
import { PendingCard } from "@/components/app/PendingCard";
import type { Dict, Lang } from "@/lib/i18n";
import { getDict } from "@/lib/lang";
import { loadPending, type Pending } from "@/lib/pending";
import { requireUser } from "@/lib/supabase/server";

const MAX = 3;

/** The two big actions; the one that matches the person's role goes first and stands out (A5). */
function Actions({ role, t, className = "" }: { role: string; t: Dict; className?: string }) {
  const req = (
    <Link key="req" className={`big-action${role === "send" ? " primary" : ""}`} href="/app/encargos/nuevo">
      <span className="ico"><Icon name="box" /></span>
      <b>{t.app_new_request}</b>
      <small>{t.nav_new_req_desc}</small>
    </Link>
  );
  const trip = (
    <Link key="trip" className={`big-action${role === "travel" ? " primary" : ""}`} href="/app/viajes/nuevo">
      <span className="ico"><Icon name="bag" /></span>
      <b>{t.app_new_trip}</b>
      <small>{t.nav_new_trip_desc}</small>
    </Link>
  );
  return <div className={`big-actions role-${role} ${className}`}>{role === "travel" ? [trip, req] : [req, trip]}</div>;
}

function Group({ title, items, mine, t, lang }: { title: string; items: Pending[]; mine: boolean; t: Dict; lang: Lang }) {
  if (items.length === 0) return null;
  return (
    <div className="pd-group">
      <h2 className="group-title">{title} <span className={`chip${mine ? " chip-mine" : ""}`}>{items.length}</span></h2>
      <div className="pd-list">{items.slice(0, MAX).map((p) => <PendingCard key={p.r.id} p={p} t={t} lang={lang} />)}</div>
      {items.length > MAX && (
        <Link className="more-link see-all" href="/app/mis-encargos">{t.home_see_all.replace("{n}", String(items.length))} →</Link>
      )}
    </div>
  );
}

export default async function Home() {
  const { t, lang } = await getDict();
  const { supabase, user } = await requireUser();
  const role = String(user!.user_metadata?.role ?? "both");
  const { mine, waiting } = await loadPending(supabase, user!.id, t);

  if (mine.length + waiting.length === 0) {
    return (
      <div className="page portal">
        <h1 className="title">{t.home_today}</h1>
        <Actions role={role} t={t} />
        <Link className="hint more-link" href="/app/explorar">{t.home_more} →</Link>
      </div>
    );
  }

  return (
    <div className="page portal">
      <section className="pending-box" aria-labelledby="pending-title">
        <h1 className="title" id="pending-title">
          {mine.length === 0 ? t.home_none_mine : mine.length === 1 ? t.home_mine_one : t.home_mine_many.replace("{n}", String(mine.length))}
        </h1>
        <div className="pending-cols">
          <Group title={t.home_mine} items={mine} mine t={t} lang={lang} />
          <Group title={t.home_waiting} items={waiting} mine={false} t={t} lang={lang} />
        </div>
      </section>
      <Actions role={role} t={t} className="only-desk" />
    </div>
  );
}
