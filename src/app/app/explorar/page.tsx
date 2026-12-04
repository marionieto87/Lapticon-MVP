import { RequestCard } from "@/components/RequestCard";
import { Empty } from "@/components/app/Empty";
import { Icon } from "@/components/app/Icon";
import { AutoSelect } from "@/components/app/AutoSubmit";
import { categories, formatShort, levelMin, type Level } from "@/lib/i18n";
import { getDict } from "@/lib/lang";
import { freeKg, isRoute, photoUrl, routeName as nameOf, routeOf, routes, statsFor, today, tripRoute, type Request, type Route, type Trip } from "@/lib/data";
import { requireUser } from "@/lib/supabase/server";

type SP = { peso?: string; cat?: string; desde?: string; nivel?: string; q?: string; orden?: string; ruta?: string; viaje?: string; mas?: string };
/** J8: how many cards show at first and on each "Ver más". */
const PAGE = 12;
const ORDERS = { vence: ["needed_by", true], pago: ["offer_cad", false], recientes: ["created_at", false] } as const;

export default async function Explore({ searchParams }: { searchParams: Promise<SP> }) {
  const { t, lang } = await getDict();
  const { supabase, user } = await requireUser();
  const me = user!.id;
  const sp = await searchParams;

  // B4 / A4: the traveler's next flight, and the one chosen with ?viaje=
  const { data: tripRows } = await supabase.from("trips").select("*").eq("traveler_id", me).gte("flight_date", today()).order("flight_date");
  const myTrips = (tripRows ?? []) as Trip[];
  const trip = sp.viaje ? myTrips.find((x) => x.id === sp.viaje) : undefined;
  const free = trip ? (await freeKg(supabase, [trip])).get(trip.id) ?? 0 : 0;
  const nextTrip = myTrips[0];

  const orderKey = (sp.orden && sp.orden in ORDERS ? sp.orden : "vence") as keyof typeof ORDERS;
  const [col, asc] = ORDERS[orderKey];
  const q = (sp.q ?? "").trim().slice(0, 60);
  const from = [sp.desde, trip?.flight_date, today()].filter(Boolean).sort().at(-1)!;
  let query = supabase
    .from("requests")
    .select("*")
    .eq("status", "open")
    .gte("needed_by", from)
    .neq("requester_id", me)
    .order(col, { ascending: asc })
    .limit(200);
  const maxWeight = Number(sp.peso);
  if (maxWeight > 0) query = query.lte("weight_kg", maxWeight);
  if (trip) query = query.lte("weight_kg", free);
  if (sp.cat && (categories as readonly string[]).includes(sp.cat)) query = query.eq("category", sp.cat);
  if (q) query = query.ilike("title", `%${q.replace(/[%_\\]/g, (c) => `\\${c}`)}%`);

  const { data } = await query;
  // Route is filtered here so the page also works before the routes migration runs.
  const route: Route | undefined = trip ? tripRoute(trip) : isRoute(sp.ruta) ? sp.ruta : undefined;
  const requests = ((data ?? []) as Request[]).filter((r) => !route || routeOf(r) === route);
  const stats = await statsFor(supabase, requests.map((r) => r.requester_id));
  const minLevel = levelMin[(sp.nivel as Level) ?? "new"] ?? 0;
  const shown = requests.filter((r) => (stats.get(r.requester_id)?.requests_delivered ?? 0) >= minLevel);

  const routeName = (r: Route) => nameOf(t, r);
  const active: { key: keyof SP; label: string }[] = [];
  if (q) active.push({ key: "q", label: `“${q}”` });
  if (!trip && route) active.push({ key: "ruta", label: routeName(route) });
  if (maxWeight > 0) active.push({ key: "peso", label: `≤ ${maxWeight} kg` });
  if (sp.cat && (categories as readonly string[]).includes(sp.cat)) active.push({ key: "cat", label: t[`cat_${sp.cat as (typeof categories)[number]}`] });
  if (sp.desde) active.push({ key: "desde", label: `${t.chip_from} ${formatShort(sp.desde, lang)}` });
  if (sp.nivel && sp.nivel in levelMin && sp.nivel !== "new") active.push({ key: "nivel", label: t[`lvl_min_${sp.nivel as "bronze" | "silver" | "gold"}`] });
  const url = (change: Partial<Record<keyof SP, string | undefined>>) => {
    // Any other change starts the list again from the top.
    const next = { ...sp, mas: undefined, ...change } as Record<string, string | undefined>;
    const p = new URLSearchParams(Object.entries(next).filter(([k, v]) => v && k !== "ok") as [string, string][]);
    return p.size ? `/app/explorar?${p}` : "/app/explorar";
  };
  const keep = Object.entries(sp).filter(([k, v]) => v && !["q", "orden", "ok", "mas"].includes(k)) as [string, string][];
  const limit = Math.max(PAGE, Math.floor(Number(sp.mas) / PAGE) * PAGE || PAGE);
  const visible = shown.slice(0, limit);
  const filterCount = active.filter((f) => f.key !== "q").length;

  return (
    <div className="page catalog">
      <div className="list-head">
        <h1>{t.explore_title}</h1>
        <span className="chip">{shown.length} {shown.length === 1 ? t.result_1 : t.results}</span>
      </div>

      {trip && (
        <div className="banner" role="note">
          <Icon name="plane" size={20} />
          <span>
            {(free > 0 ? t.fit_banner : t.fit_full)
              .replace("{date}", formatShort(trip.flight_date, lang))
              .replace("{route}", routeName(tripRoute(trip)))
              .replace("{kg}", free.toLocaleString(lang))}{" "}
            <a href={url({ viaje: undefined })}>{t.fit_off}</a>
          </span>
        </div>
      )}

      {/* Search + filters on one line; "Caben en mi viaje" and the order below, same width (B2-B4) */}
      <div className="explore-tools">
        <div className="tools-top">
          <form className="search" method="get" action="/app/explorar" role="search">
            {keep.map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
            {sp.orden && <input type="hidden" name="orden" value={sp.orden} />}
            <label className="sr-only" htmlFor="q">{t.search_label}</label>
            <input id="q" name="q" type="search" defaultValue={q} placeholder={t.search_ph} maxLength={60} />
            <button className="icon-square main" type="submit" aria-label={t.search_btn}><Icon name="search" size={20} /></button>
          </form>
          <details className="filters-box">
            <summary className="icon-square" aria-label={t.filters} title={t.filters}>
              <Icon name="filter" size={20} />{filterCount > 0 && <span className="count">{filterCount}</span>}
            </summary>
            <form className="card filters" method="get" action="/app/explorar">
              {q && <input type="hidden" name="q" value={q} />}
              {sp.orden && <input type="hidden" name="orden" value={sp.orden} />}
              {trip && <input type="hidden" name="viaje" value={trip.id} />}
              {!trip && (
                <label className="field" htmlFor="ruta">{t.route_label}
                  <select id="ruta" name="ruta" defaultValue={sp.ruta ?? ""}>
                    <option value="">{t.filter_any}</option>
                    {routes.map((r) => <option key={r} value={r}>{routeName(r)}</option>)}
                  </select>
                </label>
              )}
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
        </div>
        <div className={`tools-row${nextTrip ? "" : " single"}`}>
          {nextTrip && (
            // Plain link: a full load, so the new list always shows (same page, other filters).
            <a className={`tpill${trip ? " on" : ""}`} aria-current={trip ? "true" : undefined} href={trip ? url({ viaje: undefined }) : url({ viaje: nextTrip.id })}>
              <Icon name="plane" size={18} /><span>{t.fit_trip}</span>
            </a>
          )}
          <form method="get" action="/app/explorar" className="tpill tpill-select">
            {keep.map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
            {q && <input type="hidden" name="q" value={q} />}
            <Icon name="sort" size={18} />
            <AutoSelect id="orden" name="orden" defaultValue={orderKey} label={t.sort_label} submitLabel={t.sort_auto}
              options={[["vence", t.sort_due], ["pago", t.sort_pay], ["recientes", t.sort_new]]} />
          </form>
        </div>
      </div>

      {active.length > 0 && (
        <div className="active-chips">
          {active.map((f) => (
            <a key={f.key} className="chip chip-x" href={url({ [f.key]: undefined })} aria-label={`${t.filters_clear}: ${f.label}`}>{f.label} ×</a>
          ))}
          <a className="hint" href={trip ? url({ q: undefined, ruta: undefined, peso: undefined, cat: undefined, desde: undefined, nivel: undefined }) : "/app/explorar"}>{t.filters_clear}</a>
        </div>
      )}

      {shown.length === 0 ? (
        active.length > 0 || trip ? (
          <Empty icon="filter" title={t.empty_filter_t} text={t.empty_filter} href="/app/explorar" cta={t.filters_clear} />
        ) : (
          <Empty icon="search" title={t.empty_none_t} text={t.empty_none} href="/app/viajes/nuevo" cta={t.app_new_trip} />
        )
      ) : (
        <>
          <div className="cards">
            {visible.map((r, i) => (
              <div key={r.id} className="card-slot" id={i === limit - PAGE && i > 0 ? "mas" : undefined}>
                <RequestCard r={r} stats={stats.get(r.requester_id)} photo={photoUrl(supabase, r.photo_path)} t={t} lang={lang} />
              </div>
            ))}
          </div>
          {shown.length > limit && (
            <a className="btn btn-ghost see-more" href={`${url({ mas: String(limit + PAGE) })}#mas`}>
              {t.see_more.replace("{n}", String(shown.length - limit))}
            </a>
          )}
        </>
      )}
    </div>
  );
}
