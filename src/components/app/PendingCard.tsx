import Link from "next/link";
import { advance } from "@/app/app/encargos/actions";
import { formatDate, type Dict, type Lang } from "@/lib/i18n";
import type { Pending } from "@/lib/pending";
import { Icon } from "./Icon";

export function PendingCard({ p, t, lang, onDetail = false }: { p: Pending; t: Dict; lang: Lang; onDetail?: boolean }) {
  const { r } = p;
  const href = `/app/encargos/${r.id}`;
  return (
    <article className={`pd ${p.mine ? "pd-mine" : "pd-wait"}`}>
      <div className="pd-strip"><Icon name={p.mine ? "check" : "clock"} size={18} />{p.label}</div>
      <div className="pd-body">
        <Link className="pd-title" href={href}>{r.title}</Link>
        <div className="pd-meta">
          <b>CAD {Number(r.offer_cad).toLocaleString(lang)}</b>
          <span>{t.d_needed_by} {formatDate(r.needed_by, lang)}</span>
          {p.other && <span>{t.pd_with} {p.other}</span>}
        </div>
        {p.action && "next" in p.action ? (
          <form action={advance}>
            <input type="hidden" name="id" value={r.id} />
            <input type="hidden" name="next" value={p.action.next} />
            <button className="btn btn-main btn-block" type="submit">{p.action.label}</button>
          </form>
        ) : p.action ? (
          <Link className="btn btn-main btn-block" href={p.action.href}>{p.action.label}</Link>
        ) : null}
        {!onDetail && !(p.action && "href" in p.action) && (
          <div className="pd-secondary">
            <Link className="btn btn-ghost btn-sm" href={href}>{t.pd_details}</Link>
          </div>
        )}
      </div>
    </article>
  );
}
