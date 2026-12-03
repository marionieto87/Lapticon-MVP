import Link from "next/link";
import { formatAmount, formatShort, type Dict, type Lang } from "@/lib/i18n";
import { offerCurrency, type Request } from "@/lib/data";
import type { Pending } from "@/lib/pending";
import { Icon } from "./Icon";

/** Compact list card: status strip, title, "Con Nombre · fecha", value and arrow. */
export function ReqRow({ r, p, other, t, lang }: { r: Request; p?: Pending; other?: string; t: Dict; lang: Lang }) {
  const tone = p ? (p.mine ? "mine" : "wait") : r.status === "cancelled" ? "off" : "done";
  const label = p ? p.label : t[`st_${r.status}`];
  return (
    <Link className={`row-card tone-${tone}`} href={`/app/encargos/${r.id}`}>
      <span className="row-strip">{label}</span>
      <span className="row-main">
        <b>{r.title}</b>
        <small>{other ? `${t.pd_with} ${other} · ` : ""}{t.d_needed_by} {formatShort(r.needed_by, lang)}</small>
      </span>
      <span className="row-value">{formatAmount(Number(r.offer_cad), offerCurrency(r), lang)}</span>
      <span className="row-arrow"><Icon name="arrow" size={18} /></span>
    </Link>
  );
}
