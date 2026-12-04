import Link from "next/link";
import { FlightPath } from "@/components/FlightPath";
import { RequestCard } from "@/components/RequestCard";
import { getDict } from "@/lib/lang";
import { photoUrl, type Request } from "@/lib/data";
import { requireUser } from "@/lib/supabase/server";

export default async function MyRequests() {
  const { t, lang } = await getDict();
  const { supabase, user } = await requireUser();
  const [{ data: mine }, { data: carrying }] = await Promise.all([
    supabase.from("requests").select("*").eq("requester_id", user!.id).order("created_at", { ascending: false }),
    supabase.from("requests").select("*").eq("traveler_id", user!.id).order("needed_by"),
  ]);

  const grid = (rows: Request[], empty: string, cta: { href: string; label: string }) =>
    rows.length === 0 ? (
      <div className="empty"><p>{empty}</p><Link className="btn btn-main btn-sm" href={cta.href}>{cta.label}</Link></div>
    ) : (
      <div className="cards">
        {rows.map((r) => (
          <RequestCard key={r.id} r={r} photo={photoUrl(supabase, r.photo_path)} t={t} lang={lang} showStatus />
        ))}
      </div>
    );

  return (
    <div className="page">
      <div className="page-head"><h1>{t.app_my_requests}</h1></div>
      <FlightPath from="BOG" to="YUL" />
      {grid((mine ?? []) as Request[], t.my_requests_empty, { href: "/app/encargos/nuevo", label: t.app_new_request })}
      <div className="page-head"><h2 style={{ fontSize: "1.5rem" }}>{t.my_carrying}</h2></div>
      {grid((carrying ?? []) as Request[], t.my_carrying_empty, { href: "/app", label: t.app_explore })}
    </div>
  );
}
