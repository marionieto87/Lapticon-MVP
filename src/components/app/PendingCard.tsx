import Link from "next/link";
import { advance } from "@/app/app/encargos/actions";
import { formatAmount, formatShort, type Dict, type Lang } from "@/lib/i18n";
import { offerCurrency } from "@/lib/data";
import type { Pending } from "@/lib/pending";
import { Icon, type IconName } from "./Icon";

/** H2: a pending step points forward; a problem is amber with an alert; waiting is a clock. */
export const pendingIcon = (p: Pending): IconName => (p.warn ? "alert" : p.mine ? "next" : "clock");
export const pendingTone = (p: Pending) => (p.warn ? "warn" : p.mine ? "mine" : "wait");

export function PendingCard({ p, t, lang, onDetail = false }: { p: Pending; t: Dict; lang: Lang; onDetail?: boolean }) {
  // The title opens the detail (A3). On the detail page (J1) only the notice and its button:
  // the title and price are right below.
  const { r } = p;
  const href = `/app/encargos/${r.id}`;
  return (
    <article className={`pd pd-${pendingTone(p)}${onDetail ? " pd-slim" : ""}`}>
      <div className="pd-strip"><Icon name={pendingIcon(p)} size={18} />{p.label}</div>
      {(!onDetail || p.action) && (
        <div className="pd-body">
          {!onDetail && (
            <>
              <Link className="pd-title" href={href}>{r.title} <Icon name="arrow" size={16} /></Link>
              <div className="pd-meta">
                <b>{formatAmount(Number(r.offer_cad), offerCurrency(r), lang)}</b>
                <span>{t.d_needed_by} {formatShort(r.needed_by, lang)}</span>
                {p.other && <span>{t.pd_with} {p.other}</span>}
              </div>
            </>
          )}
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
      )}
    </article>
  );
}
