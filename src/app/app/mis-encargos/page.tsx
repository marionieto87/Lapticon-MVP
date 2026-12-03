import { Empty } from "@/components/app/Empty";
import { ReqRow } from "@/components/app/ReqRow";
import { getDict } from "@/lib/lang";
import { statsFor, type Request } from "@/lib/data";
import { loadPending } from "@/lib/pending";
import { requireUser } from "@/lib/supabase/server";

export default async function MyRequests() {
  const { t, lang } = await getDict();
  const { supabase, user } = await requireUser();
  const me = user!.id;
  const [{ data: mineRows }, { data: carryingRows }, { byId }] = await Promise.all([
    supabase.from("requests").select("*").eq("requester_id", me).order("created_at", { ascending: false }),
    supabase.from("requests").select("*").eq("traveler_id", me).order("needed_by"),
    loadPending(supabase, me, t),
  ]);
  const mine = (mineRows ?? []) as Request[];
  const carrying = (carryingRows ?? []) as Request[];
  const stats = await statsFor(supabase, [...mine.map((r) => r.traveler_id ?? ""), ...carrying.map((r) => r.requester_id)]);
  const first = (id: string | null) => (id ? stats.get(id)?.full_name.split(" ")[0] : undefined);

  // What the user has to do goes first; the rest keeps its order (most recent first).
  const yoursFirst = (rows: Request[]) =>
    [...rows].sort((a, b) => Number(byId.get(b.id)?.mine ?? false) - Number(byId.get(a.id)?.mine ?? false));
  const yours = (rows: Request[]) => rows.filter((r) => byId.get(r.id)?.mine).length;

  const section = (title: string, rows: Request[], otherOf: (r: Request) => string | null, empty: React.ReactNode) => (
    <section className="stack-sm">
      <div className="list-head">
        <h2>{title}</h2>
        {yours(rows) > 0 && <span className="chip chip-mine">{t.chip_yours.replace("{n}", String(yours(rows)))}</span>}
      </div>
      {rows.length === 0 ? empty : (
        <div className="rows">
          {yoursFirst(rows).map((r) => <ReqRow key={r.id} r={r} p={byId.get(r.id)} other={first(otherOf(r))} t={t} lang={lang} />)}
        </div>
      )}
    </section>
  );

  return (
    <div className="page narrow-list">
      <h1 className="title">{t.app_my_requests}</h1>
      {section(t.my_asked, mine, (r) => r.traveler_id,
        <Empty icon="box" title={t.empty_req_t} text={t.empty_req} href="/app/encargos/nuevo" cta={t.app_new_request} />)}
      {section(t.my_carrying, carrying, (r) => r.requester_id,
        <Empty icon="search" title={t.empty_carry_t} text={t.empty_carry} href="/app/explorar" cta={t.btn_explore} />)}
    </div>
  );
}
