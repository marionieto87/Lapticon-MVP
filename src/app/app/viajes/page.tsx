import Link from "next/link";
import { FlightPath } from "@/components/FlightPath";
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
    <div className="page">
      <div className="page-head">
        <h1>{t.app_my_trips}</h1>
        <Link className="btn btn-main" href="/app/viajes/nuevo">{t.app_new_trip}</Link>
      </div>
      <FlightPath from="BOG" to="YUL" mode="takeoff" />
      {trips.length === 0 ? (
        <div className="empty"><p>{t.my_trips_empty}</p><Link className="btn btn-main btn-sm" href="/app/viajes/nuevo">{t.app_new_trip}</Link></div>
      ) : (
        <div className="passes">
          {trips.map((tr) => (
            <article className="pass" key={tr.id}>
              <div className="pass-route">
                <div><b>{tr.origin}</b></div>
                <span className="pass-plane" aria-hidden="true">✈</span>
                <div><b>{tr.destination}</b></div>
              </div>
              <div className="pass-meta">
                <span>{formatDate(tr.flight_date, lang)}</span>
                {tr.notes && <span className="hint">{tr.notes}</span>}
              </div>
              <div className="pass-stub">
                <b>{Number(tr.space_kg).toLocaleString(lang)}</b>
                <span>{t.kg_free}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
