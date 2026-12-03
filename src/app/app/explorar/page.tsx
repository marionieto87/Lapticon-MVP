import Link from "next/link";
import { RequestCard } from "@/components/RequestCard";
import { Empty } from "@/components/app/Empty";
import { Icon } from "@/components/app/Icon";
import { categories, formatDate, levelMin, type Level } from "@/lib/i18n";
import { getDict } from "@/lib/lang";
import { photoUrl, statsFor, today, type Request } from "@/lib/data";
import { requireUser } from "@/lib/supabase/server";

type SP = { peso?: string; cat?: string; desde?: string; nivel?: string };

export default async function Explore({ searchParams }: { searchParams: Promise<SP> }) {
  const { t, lang } = await getDict();
  const { supabase, user } = await requireUser();
  const sp = await searchParams;

  let query = supabase
    .from("requests")
    .select("*")
    .eq("status", "open")
    .gte("needed_by", sp.desde || today())
    .neq("requester_id", user!.id)
    .order("needed_by", { ascending: true })
    .limit(200);
  const maxWeight = Number(sp.peso);
  if (maxWeight > 0) query = query.lte("weight_kg", maxWeight);
  if (sp.cat && (categories as readonly string[]).includes(sp.cat)) query = query.eq("category", sp.cat);

  const { data } = await query;
  const requests = (data ?? []) as Request[];
  const stats = await statsFor(supabase, requests.map((r) => r.requester_id));
  const minLevel = levelMin[(sp.nivel as Level) ?? "new"] ?? 0;
  const shown = requests.filter((r) => (stats.get(r.requester_id)?.requests_delivered ?? 0) >= minLevel);

  const active: { key: keyof SP; label: string }[] = [];
  if (maxWeight > 0) active.push({ key: "peso", label: `≤ ${maxWeight} kg` });
  if (sp.cat && (categories as readonly string[]).includes(sp.cat)) active.push({ key: "cat", label: t[`cat_${sp.cat as (typeof categories)[number]}`] });
  if (sp.desde) active.push({ key: "desde", label: `${t.filter_by} ${formatDate(sp.desde, lang)}` });
  if (sp.nivel && sp.nivel in levelMin && sp.nivel !== "new") active.push({ key: "nivel", label: t[`lvl_min_${sp.nivel as "bronze" | "silver" | "gold"}`] });
  const without = (key: keyof SP) => {
    const q = new URLSearchParams(Object.entries(sp).filter(([k, v]) => k !== key && v) as [string, string][]);
    return q.size ? `/app/explorar?${q}` : "/app/explorar";
  };

  return (
    <div className="page catalog">
      <div className="list-head">
        <h1>{t.explore_title}</h1>
        <span className="chip">{shown.length} {t.results}</span>
      </div>

      <details className="filters-box">
        <summary className="btn btn-ghost btn-sm">
          <Icon name="filter" size={18} />{t.filters}{active.length > 0 && <span className="chip chip-brand">{active.length}</span>}
        </summary>
        <form className="card filters" method="get" action="/app/explorar">
          <label className="field" htmlFor="peso">{t.filter_weight}
            <input id="peso" name="peso" type="number" min="0.1" step="0.1" defaultValue={sp.peso ?? ""} />
          </label>
          <label className="field" htmlFor="cat">{t.filter_category}
            <select id="cat" name="cat" defaultValue={sp.cat ?? ""}>
              <option value="">{t.filter_any}</option>
              {categories.map((c) => <option key={c} value={c}>{t[`cat_${c}`]}</option>)}
            </select>
          </label>
          <label className="field" htmlFor="desde">{t.filter_by}
            <input id="desde" name="desde" type="date" defaultValue={sp.desde ?? ""} />
          </label>
          <label className="field" htmlFor="nivel">{t.filter_level}
            <select id="nivel" name="nivel" defaultValue={sp.nivel ?? ""}>
              <option value="">{t.filter_any}</option>
              <option value="bronze">{t.lvl_min_bronze}</option>
              <option value="silver">{t.lvl_min_silver}</option>
              <option value="gold">{t.lvl_min_gold}</option>
            </select>
          </label>
          <button className="btn btn-main" type="submit">{t.filter_btn}</button>
        </form>
      </details>

      {active.length > 0 && (
        <div className="active-chips">
          {active.map((f) => (
            <Link key={f.key} className="chip chip-x" href={without(f.key)} aria-label={`${t.filters_clear}: ${f.label}`}>{f.label} ×</Link>
          ))}
          <Link className="hint" href="/app/explorar">{t.filters_clear}</Link>
        </div>
      )}

      {shown.length === 0 ? (
        active.length > 0 ? (
          <Empty icon="filter" title={t.empty_filter_t} text={t.empty_filter} href="/app/explorar" cta={t.filters_clear} />
        ) : (
          <Empty icon="search" title={t.empty_none_t} text={t.empty_none} href="/app/viajes/nuevo" cta={t.app_new_trip} />
        )
      ) : (
        <div className="cards">
          {shown.map((r) => (
            <RequestCard key={r.id} r={r} stats={stats.get(r.requester_id)} photo={photoUrl(supabase, r.photo_path)} t={t} lang={lang} />
          ))}
        </div>
      )}
    </div>
  );
}
