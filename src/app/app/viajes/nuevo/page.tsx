import { getDict } from "@/lib/lang";
import { today } from "@/lib/data";
import { createTrip } from "../actions";

export default async function NewTrip({ searchParams }: { searchParams: Promise<{ error?: string; ruta?: string }> }) {
  const { t } = await getDict();
  const { error, ruta } = await searchParams;
  const route = ruta === "BOG-YUL" ? "BOG-YUL" : ruta === "MIA-BOG" ? "MIA-BOG" : "BOG-YUL";
  return (
    <div className="page narrow center">
      <div className="page-head"><h1>{t.app_new_trip}</h1></div>
      {error && <p className="error">{t.err_trip}</p>}
      <form action={createTrip} className="card stack">
        {/* C6 / F1: the route as a clear choice instead of fixed code text */}
        <fieldset className="route-pick">
          <legend className="field">{t.trip_route}</legend>
          {(["MIA-BOG", "BOG-YUL"] as const).map((r) => (
            <label key={r} className="route-opt">
              <input type="radio" name="route" value={r} defaultChecked={route === r} />
              <b>{r === "MIA-BOG" ? t.route_MIA_BOG : t.route_BOG_YUL}</b>
              <small>{r === "MIA-BOG" ? "MIA Miami International → BOG El Dorado" : "BOG El Dorado → YUL Montréal-Trudeau"}</small>
            </label>
          ))}
        </fieldset>
        <div className="grid-2">
          <label className="field" htmlFor="flight_date">{t.trip_date}
            <input id="flight_date" name="flight_date" type="date" min={today()} required />
          </label>
          <label className="field" htmlFor="space_kg">{t.trip_space}
            <input id="space_kg" name="space_kg" type="number" min="0.5" max="46" step="0.5" required />
          </label>
        </div>
        <label className="field" htmlFor="notes">{t.trip_notes}
          <textarea id="notes" name="notes" placeholder={t.trip_notes_ph} maxLength={300} />
        </label>
        <button className="btn btn-main" type="submit">{t.trip_publish}</button>
      </form>
    </div>
  );
}
