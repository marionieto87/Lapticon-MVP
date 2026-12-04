import type { SupabaseClient } from "@supabase/supabase-js";
import type { Dict } from "./i18n";
import { routeOf, statsFor, today, withCities, type Request } from "./data";

/** Whose move it is on a request, seen by the signed-in user. */
export type Pending = {
  r: Request;
  mine: boolean;              // true = "te toca a ti", false = waiting on the other person
  warn?: boolean;             // something went wrong (e.g. the date passed): amber, not green
  label: string;              // what is missing, in the user's words
  other: string;              // first name of the other person ("" when nobody yet)
  action?: { next: string; label: string } | { href: string; label: string };
};

const fill = (s: string, name: string) => s.replace("{name}", name || "—");

export async function loadPending(supabase: SupabaseClient, me: string, t: Dict) {
  const [{ data: rows }, { data: rated }] = await Promise.all([
    supabase
      .from("requests")
      .select("*")
      .or(`requester_id.eq.${me},traveler_id.eq.${me}`)
      .in("status", ["open", "accepted", "handed_over", "in_transit", "delivered"])
      .order("created_at", { ascending: false })
      .limit(100),
    supabase.from("ratings").select("request_id").eq("rater_id", me),
  ]);
  const requests = (rows ?? []) as Request[];
  const ratedIds = new Set(((rated ?? []) as { request_id: string }[]).map((x) => x.request_id));
  const stats = await statsFor(supabase, requests.flatMap((r) => [r.requester_id, r.traveler_id ?? ""]));
  const first = (id: string | null) => (id ? stats.get(id)?.full_name.split(" ")[0] ?? "" : "");

  const items = requests
    .map((r) => pendingFor(r, me, first(r.requester_id === me ? r.traveler_id : r.requester_id), ratedIds.has(r.id), t))
    .filter((p): p is Pending => p !== null);
  // "Te toca a ti" first; inside each group what is due first goes on top.
  items.sort((a, b) => a.r.needed_by.localeCompare(b.r.needed_by));
  return {
    mine: items.filter((i) => i.mine),
    waiting: items.filter((i) => !i.mine),
    byId: new Map(items.map((i) => [i.r.id, i])),
  };
}

/** The single pending step for one request, or null when nothing is pending. */
export function pendingFor(r: Request, me: string, other: string, rated: boolean, t: Dict): Pending | null {
  const asRequester = r.requester_id === me;
  if (!asRequester && r.traveler_id !== me) return null;
  const p = (mine: boolean, label: string, action?: Pending["action"]): Pending => ({ r, mine, label, other, action });

  switch (r.status) {
    case "open":
      if (!asRequester) return null;
      return r.needed_by < today()
        ? { ...p(true, t.pd_expired, { href: `/app/encargos/${r.id}#fecha`, label: t.pd_expired_btn }), warn: true }
        : p(false, t.pd_wait_traveler);
    case "accepted":
      if (r.traveler_buys) return asRequester ? p(false, fill(t.pd_wait_buy, other)) : p(true, t.pd_buy, { next: "handed_over", label: t.pd_buy_btn });
      return asRequester
        ? p(true, fill(withCities(t.pd_handover, routeOf(r)), other), { next: "handed_over", label: fill(t.pd_handover_btn, other) })
        : p(false, fill(t.pd_wait_handover, other));
    case "handed_over":
      return asRequester ? p(false, fill(t.pd_wait_travel, other)) : p(true, t.pd_travel, { next: "in_transit", label: t.act_in_transit_short });
    case "in_transit":
      return asRequester ? p(true, t.pd_confirm, { next: "delivered", label: t.act_delivered }) : p(false, fill(t.pd_wait_confirm, other));
    case "delivered":
      return !rated && r.traveler_id ? p(true, fill(t.pd_rate, other), { href: `/app/encargos/${r.id}#calificar`, label: fill(t.pd_rate_btn, other) }) : null;
    default:
      return null;
  }
}
