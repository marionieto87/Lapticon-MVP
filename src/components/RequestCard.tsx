import Link from "next/link";
import { formatAmount, formatShort, type Dict, type Lang } from "@/lib/i18n";
import { offerCurrency, routeOf, type Request, type Stats } from "@/lib/data";
import { Icon } from "./app/Icon";
import { LevelBadge, StatusBadge } from "./Badges";

/** B1 compact card when there is no photo, B5 weight up front, B6 pay per kilo. */
export function RequestCard({ r, stats, photo, t, lang, showStatus = false }: {
  r: Request; stats?: Stats; photo: string | null; t: Dict; lang: Lang; showStatus?: boolean;
}) {
  const cur = offerCurrency(r);
  const kg = Number(r.weight_kg);
  const perKg = kg > 0 ? Math.round(Number(r.offer_cad) / kg) : 0;
  const route = routeOf(r);
  return (
    <Link className={`req${photo ? "" : " req-compact"}`} href={`/app/encargos/${r.id}`}>
      {photo ? (
        <div className="ph">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt="" loading="lazy" decoding="async" />
        </div>
      ) : (
        <span className={`cat-ico cat-${r.category}`} aria-hidden="true"><Icon name={r.category} size={26} /></span>
      )}
      <div className="body">
        <div className="row" style={{ gap: 6 }}>
          <span className={`badge cat-${r.category}`}>{t[`cat_${r.category}`]}</span>
          {route === "MIA-BOG" && <span className="badge badge-route">{t.route_MIA_BOG}</span>}
          {showStatus ? <StatusBadge status={r.status} t={t} /> : <LevelBadge stats={stats} t={t} />}
        </div>
        <h3>{r.title}</h3>
        <div className="req-facts">
          <b className="kg">{kg.toLocaleString(lang)} kg</b>
          <span>{t.d_needed_by} {formatShort(r.needed_by, lang)}</span>
        </div>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <span className="offer">
            {formatAmount(Number(r.offer_cad), cur, lang)}
            {perKg > 0 && <small className="per-kg"> · {t.per_kg.replace("{n}", perKg.toLocaleString(lang))}</small>}
          </span>
          {stats && <span className="hint">{stats.full_name.split(" ")[0]}</span>}
        </div>
      </div>
    </Link>
  );
}
