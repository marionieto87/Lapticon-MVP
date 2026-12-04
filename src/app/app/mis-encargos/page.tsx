import Link from "next/link";
import { Empty } from "@/components/app/Empty";
import { ReqRow } from "@/components/app/ReqRow";
import type { Dict, Lang } from "@/lib/i18n";
import { getDict } from "@/lib/lang";
import { statsFor, type Request } from "@/lib/data";
import { loadPending, type Pending } from "@/lib/pending";
import { requireUser } from "@/lib/supabase/server";

type Sec = { key: string; title: string; rows: Request[]; otherOf: (r: Request) => string | null; empty: React.ReactNode; line: React.ReactNode };

export default async function MyRequests() {
  const { t, lang } = await getDict();
  const { supabase, user } = await requireUser();
  const me = user!.id;
  const role = String(user!.user_metadata?.role ?? "both");
  const [{ data: mineRows }, { data: carryingRows }, { byId }] = await Promise.all([
    supabase.from("requests").select("*").eq("requester_id", me).order("created_at", { ascending: false }),
    supabase.from("requests").select("*").eq("traveler_id", me).order("needed_by"),
    loadPending(supabase, me, t),
  ]);
  const mine = (mineRows ?? []) as Request[];
  const carrying = (carryingRows ?? []) as Request[];
  const stats = await statsFor(supabase, [...mine.map((r) => r.traveler_id ?? ""), ...carrying.map((r) => r.requester_id)]);
  const first = (id: string | null) => (id ? stats.get(id)?.full_name.split(" ")[0] : undefined);

  const sections: Sec[] = [
    {
      key: "asked", title: t.my_asked, rows: mine, otherOf: (r) => r.traveler_id,
      empty: <Empty icon="box" title={t.empty_req_t} text={t.empty_req} href="/app/encargos/nuevo" cta={t.app_new_request} />,
      line: <p className="hint empty-line">{t.empty_line_req} <Link href="/app/encargos/nuevo">{t.app_new_request}</Link></p>,
    },
    {
      key: "carry", title: t.my_carrying, rows: carrying, otherOf: (r) => r.requester_id,
      empty: <Empty icon="search" title={t.empty_carry_t} text={t.empty_carry} href="/app/explorar" cta={t.btn_explore} />,
      line: <p className="hint empty-line">{t.empty_line_carry} <Link href="/app/explorar">{t.btn_explore}</Link></p>,
    },
  ];
  // E1: the section with content (or the one of the person's role) goes first; an empty one is a single line.
  const score = (s: Sec) => (s.rows.length ? 2 : 0) + ((role === "travel") === (s.key === "carry") ? 1 : 0);
  sections.sort((a, b) => score(b) - score(a));
  const allEmpty = mine.length + carrying.length === 0;

  return (
    <div className="page narrow-list">
      <h1 className="title">{t.app_my_requests}</h1>
      {sections.map((s, i) => (
        <Section key={s.key} s={s} byId={byId} first={first} t={t} lang={lang} compactEmpty={!allEmpty || i > 0} />
      ))}
    </div>
  );
}

function Section({ s, byId, first, t, lang, compactEmpty }: {
  s: Sec; byId: Map<string, Pending>; first: (id: string | null) => string | undefined; t: Dict; lang: Lang; compactEmpty: boolean;
}) {
  // E5: delivered (nothing left to do) and cancelled go to a folded group.
  const finished = (r: Request) => r.status === "cancelled" || (r.status === "delivered" && !byId.get(r.id));
  const active = s.rows.filter((r) => !finished(r));
  const done = s.rows.filter(finished);
  // What the user has to do goes first.
  const sorted = [...active].sort((a, b) => Number(byId.get(b.id)?.mine ?? false) - Number(byId.get(a.id)?.mine ?? false));
  const yours = active.filter((r) => byId.get(r.id)?.mine).length;
  const row = (r: Request) => <ReqRow key={r.id} r={r} p={byId.get(r.id)} other={first(s.otherOf(r))} t={t} lang={lang} />;

  return (
    <section className="stack-sm">
      <div className="list-head">
        <h2>{s.title}</h2>
        {yours > 0 && <span className="chip chip-mine">{t.chip_yours.replace("{n}", String(yours))}</span>}
      </div>
      {s.rows.length === 0 ? (compactEmpty ? s.line : s.empty) : (
        <>
          {active.length > 0 && <div className="rows">{sorted.map(row)}</div>}
          {done.length > 0 && (
            <details className="fold">
              <summary>{t.done_group.replace("{n}", String(done.length))}</summary>
              <div className="rows">{done.map(row)}</div>
            </details>
          )}
        </>
      )}
    </section>
  );
}
