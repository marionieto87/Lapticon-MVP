import Link from "next/link";
import { advance } from "@/app/app/encargos/actions";
import { formatAmount, formatShort, type Dict, type Lang } from "@/lib/i18n";
import { offerCurrency } from "@/lib/data";
import type { Pending } from "@/lib/pending";
import { Icon } from "./Icon";

export function PendingCard({ p, t, lang, onDetail = false }: { p: Pending; t: Dict; lang: Lang; onDetail?: boolean }) {
  // The title opens the detail (A3); on the detail page itself it is plain text.
  const { r } = p;
  const href = `/app/encargos/${r.id}`;
  return (
    <article className={`pd ${p.mine ? "pd-mine" : "pd-wait"}`}>
      <div className="pd-strip"><Icon name={p.mine ? "check" : "clock"} size={18} />{p.label}</div>
      <div className="pd-body">
        {onDetail ? <b className="pd-title">{r.title}</b> : <Link className="pd-title" href={href}>{r.title} <Icon name="arrow" size={16} /></Link>}
        <div className="pd-meta">
          <b>{formatAmount(Number(r.offer_cad), offerCurrency(r), lang)}</b>
          <span>{t.d_needed_by} {formatShort(r.needed_by, lang)}</span>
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
      </div>
    </article>
  );
}
