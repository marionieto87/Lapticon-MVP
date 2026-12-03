import Link from "next/link";
import { Icon } from "@/components/app/Icon";
import { PendingCard } from "@/components/app/PendingCard";
import { getDict } from "@/lib/lang";
import { loadPending } from "@/lib/pending";
import { requireUser } from "@/lib/supabase/server";

export default async function Home() {
  const { t, lang } = await getDict();
  const { supabase, user } = await requireUser();
  const { mine, waiting } = await loadPending(supabase, user!.id, t);
  const total = mine.length + waiting.length;

  if (total === 0) {
    return (
      <div className="page portal">
        <h1 className="title">{t.home_today}</h1>
        <div className="big-actions">
          <Link className="big-action" href="/app/encargos/nuevo">
            <span className="ico"><Icon name="box" /></span>
            <b>{t.app_new_request}</b>
            <small>{t.nav_new_req_desc}</small>
          </Link>
          <Link className="big-action" href="/app/viajes/nuevo">
            <span className="ico"><Icon name="bag" /></span>
            <b>{t.app_new_trip}</b>
            <small>{t.nav_new_trip_desc}</small>
          </Link>
        </div>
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
          {mine.length > 0 && (
            <div className="pd-group">
              <h2 className="group-title">{t.home_mine} <span className="chip chip-mine">{mine.length}</span></h2>
              <div className="pd-list">{mine.map((p) => <PendingCard key={p.r.id} p={p} t={t} lang={lang} />)}</div>
            </div>
          )}
          {waiting.length > 0 && (
            <div className="pd-group">
              <h2 className="group-title">{t.home_waiting} <span className="chip">{waiting.length}</span></h2>
              <div className="pd-list">{waiting.map((p) => <PendingCard key={p.r.id} p={p} t={t} lang={lang} />)}</div>
            </div>
          )}
        </div>
      </section>
      <div className="big-actions only-desk">
        <Link className="big-action" href="/app/encargos/nuevo">
          <span className="ico"><Icon name="box" /></span>
          <b>{t.app_new_request}</b>
          <small>{t.nav_new_req_desc}</small>
        </Link>
        <Link className="big-action" href="/app/viajes/nuevo">
          <span className="ico"><Icon name="bag" /></span>
          <b>{t.app_new_trip}</b>
          <small>{t.nav_new_trip_desc}</small>
        </Link>
      </div>
    </div>
  );
}
