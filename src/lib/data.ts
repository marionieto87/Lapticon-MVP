import type { SupabaseClient } from "@supabase/supabase-js";
import type { Category } from "./i18n";

export type Status = "open" | "accepted" | "handed_over" | "in_transit" | "delivered" | "cancelled";
export type PickupMode = "requester_delivers" | "traveler_buys" | "either";

export type Request = {
  id: string;
  requester_id: string;
  title: string;
  description: string | null;
  category: Category;
  photo_path: string | null;
  length_cm: number;
  width_cm: number;
  height_cm: number;
  weight_kg: number;
  item_value: number | null;
  item_currency: "COP" | "CAD" | "USD";
  pickup_mode: PickupMode;
  needed_by: string;
  offer_cad: number;
  status: Status;
  traveler_id: string | null;
  trip_id: string | null;
  traveler_buys: boolean | null;
  created_at: string;
  accepted_at?: string | null;
  delivered_at?: string | null;
  // Added by supabase/migrations/20261203_rutas_y_pasos.sql; absent until it runs.
  route?: Route;
  offer_currency?: "CAD" | "USD";
  handed_over_at?: string | null;
  in_transit_at?: string | null;
};

export type Route = "BOG-YUL" | "YUL-BOG" | "MIA-BOG";
/** The main route first (I6). */
export const routes: Route[] = ["BOG-YUL", "YUL-BOG", "MIA-BOG"];
export const isRoute = (v: unknown): v is Route => routes.includes(v as Route);
/** Airport codes of each route: [origin, destination]. */
export const ROUTE_AIRPORTS: Record<Route, readonly [string, string]> = { "BOG-YUL": ["BOG", "YUL"], "YUL-BOG": ["YUL", "BOG"], "MIA-BOG": ["MIA", "BOG"] };
const CITY: Record<string, string> = { BOG: "Bogotá", YUL: "Montreal", MIA: "Miami" };
/** City names of a route, e.g. ["Bogotá", "Montreal"]. */
export const routeCities = (r: Route) => ROUTE_AIRPORTS[r].map((c) => CITY[c]) as [string, string];
export const routeOf = (r: { route?: Route | null }): Route => r.route ?? "BOG-YUL";
export const tripRoute = (t: { origin: string; destination: string }): Route =>
  routes.find((r) => ROUTE_AIRPORTS[r][0] === t.origin && ROUTE_AIRPORTS[r][1] === t.destination) ?? "BOG-YUL";
export const offerCurrency = (r: Request) => r.offer_currency ?? (routeOf(r) === "MIA-BOG" ? "USD" : "CAD");
type RouteDict = Record<"route_BOG_YUL" | "route_YUL_BOG" | "route_MIA_BOG" | "route_BOG_YUL_desc" | "route_YUL_BOG_desc" | "route_MIA_BOG_desc" | "route_air_BOG_YUL" | "route_air_YUL_BOG" | "route_air_MIA_BOG", string>;
const rk = (r: Route) => r.replace("-", "_") as "BOG_YUL" | "YUL_BOG" | "MIA_BOG";
export const routeName = (t: RouteDict, r: Route) => t[`route_${rk(r)}`];
export const routeDesc = (t: RouteDict, r: Route) => t[`route_${rk(r)}_desc`];
export const routeAirports = (t: RouteDict, r: Route) => t[`route_air_${rk(r)}`];
/** Fill {from} and {to} with the route's cities. */
export const withCities = (s: string, r: Route) => { const [a, b] = routeCities(r); return s.replace(/\{from\}/g, a).replace(/\{to\}/g, b); };
/** Miami -> Bogotá: the favor is 15 % of the item value. */
export const MIA_FEE = 0.15;

/** A database error that means the routes migration has not run yet. */
export const missingColumn = (e: { code?: string; message?: string } | null) =>
  !!e && (e.code === "42703" || e.code === "PGRST204" || /column .* does not exist|Could not find the .* column/i.test(e.message ?? ""));

export type Trip = {
  id: string;
  traveler_id: string;
  flight_date: string;
  origin: string;
  destination: string;
  space_kg: number;
  notes: string | null;
};

export type Stats = {
  id: string;
  full_name: string;
  city: string | null;
  requests_delivered: number;
  requests_posted: number;
  trips_delivered: number;
  avg_stars: number | null;
  ratings_count: number;
};

export async function statsFor(supabase: SupabaseClient, ids: string[]) {
  const unique = [...new Set(ids.filter(Boolean))];
  const map = new Map<string, Stats>();
  if (unique.length === 0) return map;
  const { data } = await supabase.from("profile_stats").select("*").in("id", unique);
  for (const row of (data ?? []) as Stats[]) {
    map.set(row.id, {
      ...row,
      requests_delivered: Number(row.requests_delivered),
      requests_posted: Number(row.requests_posted),
      trips_delivered: Number(row.trips_delivered),
      ratings_count: Number(row.ratings_count),
      avg_stars: row.avg_stars === null ? null : Number(row.avg_stars),
    });
  }
  return map;
}

export function photoUrl(supabase: SupabaseClient, path: string | null) {
  if (!path) return null;
  return supabase.storage.from("photos").getPublicUrl(path).data.publicUrl;
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

/** Kilos still free on each trip: space minus the weight of requests it carries. */
export async function freeKg(supabase: SupabaseClient, trips: Trip[]) {
  const map = new Map<string, number>(trips.map((t) => [t.id, Number(t.space_kg)]));
  if (trips.length === 0) return map;
  const { data } = await supabase
    .from("requests")
    .select("trip_id, weight_kg")
    .in("trip_id", trips.map((t) => t.id))
    .in("status", ["accepted", "handed_over", "in_transit", "delivered"]);
  for (const row of (data ?? []) as { trip_id: string; weight_kg: number }[]) {
    map.set(row.trip_id, Math.max(0, Math.round(((map.get(row.trip_id) ?? 0) - Number(row.weight_kg)) * 10) / 10));
  }
  return map;
}
