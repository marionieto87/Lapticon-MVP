import { Empty } from "@/components/app/Empty";
import { formatDate } from "@/lib/i18n";
import { getDict } from "@/lib/lang";
import type { Trip } from "@/lib/data";
import { requireUser } from "@/lib/supabase/server";

export default async function MyTrips() {
  const { t, lang } = await getDict();
  const { supabase, user } = await requireUser();
  const { data } = await supabase.from("trips").select("*").eq("traveler_id", user!.id).order("flight_date", { ascending: false });
  const trips = (data ?? []) as Trip[];

  return (
    <div className="page narrow-list">
      <h1 className="title">{t.app_my_trips}</h1>
      {trips.length === 0 ? (
        <Empty icon="bag" title={t.empty_trips_t} text={t.empty_trips} href="/app/viajes/nuevo" cta={t.app_new_trip} />
      ) : (
        <div className="rows">
          {trips.map((tr) => (
            <div className="row-card tone-done" key={tr.id}>
              <span className="row-strip">{formatDate(tr.flight_date, lang)}</span>
              <span className="row-main">
                <b>{tr.origin} → {tr.destination}</b>
                {tr.notes && <small>{tr.notes}</small>}
              </span>
              <span className="row-value">{Number(tr.space_kg).toLocaleString(lang)} {t.kg_free}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
