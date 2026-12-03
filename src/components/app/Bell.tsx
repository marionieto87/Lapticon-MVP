import Link from "next/link";
import { formatShort, type Dict, type Lang } from "@/lib/i18n";
import type { Pending } from "@/lib/pending";
import { Icon } from "./Icon";
import { Popover } from "./Popover";

export function Bell({ items, t, lang }: { items: Pending[]; t: Dict; lang: Lang }) {
  const n = items.length;
  const label = n ? `${t.notif_title} (${n})` : t.notif_title;
  return (
    <Popover
      className="bell"
      label={label}
      summary={<span className="icon-btn"><Icon name="bell" />{n > 0 && <span className="count">{n > 9 ? "9+" : n}</span>}</span>}
    >
      <div className="notif">
        <div className="notif-head"><b>{t.notif_title}</b></div>
        {n === 0 ? (
          <div className="notif-empty">
            <b>{t.notif_empty_t}</b>
            <span>{t.notif_empty}</span>
          </div>
        ) : (
          <ul>
            {items.slice(0, 6).map((p) => (
              <li key={p.r.id}>
                <Link href={`/app/encargos/${p.r.id}`}>
                  <span className="dot" aria-hidden="true" />
                  <span>
                    <b>{p.label}</b>
                    <span className="two-lines">{p.r.title}</span>
                    <small>{t.d_needed_by} {formatShort(p.r.needed_by, lang)}</small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Link className="notif-all" href="/app">{t.notif_all}</Link>
      </div>
    </Popover>
  );
}
