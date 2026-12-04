import { getDict } from "@/lib/lang";
import { isRoute, routeAirports, routeName, routes, today } from "@/lib/data";
import { createTrip } from "../actions";

export default async function NewTrip({ searchParams }: { searchParams: Promise<{ error?: string; ruta?: string }> }) {
  const { t } = await getDict();
  const { error, ruta } = await searchParams;
  const route = isRoute(ruta) ? ruta : "BOG-YUL";
  return (
    <div className="page narrow center">
      <div className="page-head"><h1>{t.app_new_trip}</h1></div>
      {error && <p className="error">{t.err_trip}</p>}
      <form action={createTrip} className="card stack">
        {/* C6 / F1: the route as a clear choice instead of fixed code text */}
        <fieldset className="route-pick">
          <legend className="field">{t.trip_route}</legend>
          {routes.map((r) => (
            <label key={r} className="route-opt">
              <input type="radio" name="route" value={r} defaultChecked={route === r} />
              <b>{routeName(t, r)}</b>
              <small>{routeAirports(t, r)}</small>
            </label>
          ))}
        </fieldset>
        <div className="grid-2">
          <label className="field" htmlFor="flight_date">{t.trip_date}
            <input id="flight_date" name="flight_date" type="date" min={today()} required />
          </label>
          <label className="field" htmlFor="space_kg">{t.trip_space}
            <input id="space_kg" name="space_kg" type="number" min="0.5" max="46" step="0.5" placeholder={t.trip_space_ph} aria-describedby="space_hint" required />
            <small id="space_hint">{t.trip_space_hint}</small>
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
