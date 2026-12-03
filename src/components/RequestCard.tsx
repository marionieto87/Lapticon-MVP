import Link from "next/link";
import { formatAmount, formatShort, type Dict, type Lang } from "@/lib/i18n";
import { offerCurrency, routeName, routeOf, type Request, type Stats } from "@/lib/data";
import { Icon } from "./app/Icon";
import { LevelBadge, StatusBadge } from "./Badges";

/**
 * One compact card for every request (J6): the photo is a square thumbnail where the
 * category icon goes. Weight up front (B5), pay per kilo with its currency (B6, H5),
 * and the requester's level next to their name (I1).
 */
export function RequestCard({ r, stats, photo, t, lang, showStatus = false }: {
  r: Request; stats?: Stats; photo: string | null; t: Dict; lang: Lang; showStatus?: boolean;
}) {
  const cur = offerCurrency(r);
  const kg = Number(r.weight_kg);
  const perKg = kg > 0 ? Math.round(Number(r.offer_cad) / kg) : 0;
  const route = routeOf(r);
  return (
    <Link className="req req-compact" href={`/app/encargos/${r.id}`}>
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="req-thumb" src={photo} alt="" loading="lazy" decoding="async" />
      ) : (
        <span className={`cat-ico cat-${r.category}`} aria-hidden="true"><Icon name={r.category} size={26} /></span>
      )}
      <div className="body">
        <div className="row" style={{ gap: 6 }}>
          <span className={`badge cat-${r.category}`}>{t[`cat_${r.category}`]}</span>
          {route !== "BOG-YUL" && <span className="badge badge-route">{routeName(t, route)}</span>}
          {showStatus && <StatusBadge status={r.status} t={t} />}
        </div>
        <h3>{r.title}</h3>
        <div className="req-facts">
          <b className="kg">{kg.toLocaleString(lang)} kg</b>
          <span>{t.d_needed_by} {formatShort(r.needed_by, lang)}</span>
        </div>
        <div className="req-foot">
          <span className="offer">
            {formatAmount(Number(r.offer_cad), cur, lang)}
            {perKg > 0 && <small className="per-kg"> · {t.per_kg.replace("{cur}", cur).replace("{n}", perKg.toLocaleString(lang))}</small>}
          </span>
          {stats && !showStatus && (
            <span className="who">{stats.full_name.split(" ")[0]} <LevelBadge stats={stats} t={t} /></span>
          )}
        </div>
      </div>
    </Link>
  );
}
