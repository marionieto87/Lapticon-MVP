import Link from "next/link";
import { Empty } from "@/components/app/Empty";
import { Icon } from "@/components/app/Icon";
import { formatShort, type Dict, type Lang } from "@/lib/i18n";
import { getDict } from "@/lib/lang";
import { freeKg, routeName, today, tripRoute, type Trip } from "@/lib/data";
import { requireUser } from "@/lib/supabase/server";
import { deleteTrip } from "./actions";

export default async function MyTrips() {
  const { t, lang } = await getDict();
  const { supabase, user } = await requireUser();
  const { data } = await supabase.from("trips").select("*").eq("traveler_id", user!.id).order("flight_date");
  const trips = (data ?? []) as Trip[];
  const free = await freeKg(supabase, trips);
  const { data: reqRows } = trips.length
    ? await supabase.from("requests").select("trip_id").in("trip_id", trips.map((x) => x.id))
    : { data: [] };
  const carried = new Map<string, number>();
  for (const r of (reqRows ?? []) as { trip_id: string }[]) carried.set(r.trip_id, (carried.get(r.trip_id) ?? 0) + 1);

  // E4: upcoming first (soonest on top), past folded.
  const upcoming = trips.filter((x) => x.flight_date >= today());
  const past = trips.filter((x) => x.flight_date < today()).reverse();

  return (
    <div className="page narrow-list">
      {/* J4: publishing a trip from the list itself */}
      <div className="list-head spread">
        <h1>{t.app_my_trips}</h1>
        {trips.length > 0 && <Link className="btn btn-main btn-sm" href="/app/viajes/nuevo"><Icon name="plus" size={18} />{t.app_new_trip}</Link>}
      </div>
      {trips.length === 0 ? (
        <Empty icon="bag" title={t.empty_trips_t} text={t.empty_trips} href="/app/viajes/nuevo" cta={t.app_new_trip} />
      ) : (
        <>
          <section className="stack-sm">
            <h2 className="group-title">{t.trips_next}</h2>
            {upcoming.length === 0 ? (
              <p className="hint empty-line">{t.empty_trips} <Link href="/app/viajes/nuevo">{t.app_new_trip}</Link></p>
            ) : (
              <div className="rows trip-grid">{upcoming.map((tr) => <TripRow key={tr.id} tr={tr} free={free.get(tr.id) ?? 0} n={carried.get(tr.id) ?? 0} t={t} lang={lang} />)}</div>
            )}
          </section>
          {past.length > 0 && (
            <details className="fold">
              <summary>{t.trips_past.replace("{n}", String(past.length))}</summary>
              <div className="rows trip-grid">{past.map((tr) => <TripRow key={tr.id} tr={tr} free={free.get(tr.id) ?? 0} n={carried.get(tr.id) ?? 0} t={t} lang={lang} past />)}</div>
            </details>
          )}
        </>
      )}
    </div>
  );
}

function TripRow({ tr, free, n, t, lang, past = false }: { tr: Trip; free: number; n: number; t: Dict; lang: Lang; past?: boolean }) {
  const route = routeName(t, tripRoute(tr));
  return (
    <div className={`row-card trip-card tone-${past ? "off" : "done"}`}>
      <span className="row-strip">{formatShort(tr.flight_date, lang)}</span>
      <span className="row-main">
        <b>{route}</b>
        {/* J5: always say how many requests ride on this flight */}
        <small>{n > 0 ? (n === 1 ? t.trip_carrying_one : t.trip_carrying.replace("{n}", String(n))) : t.trip_none_yet}{tr.notes ? ` · ${tr.notes}` : ""}</small>
      </span>
      {/* D7: kilos left after what was accepted */}
      <span className="row-value">{t.trip_free.replace("{n}", free.toLocaleString(lang))}</span>
      {!past && (
        <span className="trip-actions">
          <Link className="btn btn-ghost btn-sm" href={`/app/explorar?viaje=${tr.id}`}><Icon name="search" size={18} />{t.trip_see}</Link>
          {n === 0 && (
            <form action={deleteTrip}>
              <input type="hidden" name="id" value={tr.id} />
              <button className="btn btn-ghost btn-sm icon-only" type="submit" aria-label={t.trip_delete} title={t.trip_delete}><Icon name="trash" size={18} /></button>
            </form>
          )}
        </span>
      )}
    </div>
  );
}
