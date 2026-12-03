"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { restoreTrip } from "@/app/app/viajes/actions";
import { Icon } from "./Icon";

export type ToastLabels = Record<string, string> & { undo: string; close: string; received: string; receivedPlain: string };

/**
 * Short success message after an action (A6). Server actions redirect with
 * ?ok=<key>; the message shows once and the parameter is removed from the URL.
 * ?ok=recibido is the one delightful moment (G6); ?ok=viaje_borrado offers "Deshacer" (E3).
 */
export function Toast({ l }: { l: ToastLabels }) {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [shown, setShown] = useState<{ key: string; name: string; undo: string } | null>(null);

  useEffect(() => {
    const key = sp.get("ok");
    if (!key) return;
    setShown({ key, name: sp.get("n") ?? "", undo: sp.get("undo") ?? "" });
    const rest = new URLSearchParams(sp);
    ["ok", "n", "undo"].forEach((k) => rest.delete(k));
    router.replace(rest.size ? `${pathname}?${rest}` : pathname, { scroll: false });
  }, [sp, pathname, router]);

  useEffect(() => {
    if (!shown) return;
    const id = setTimeout(() => setShown(null), shown.undo ? 8000 : shown.key === "recibido" ? 6000 : 4500);
    return () => clearTimeout(id);
  }, [shown]);

  if (!shown) return null;
  const big = shown.key === "recibido";
  const text = big ? (shown.name ? l.received.replace("{name}", shown.name) : l.receivedPlain) : l[shown.key];
  if (!text) return null;
  return (
    <div className={`toast${big ? " toast-big" : ""}`} role="status">
      <span className="t-ico"><Icon name="check" size={big ? 30 : 18} /></span>
      <span>{text}</span>
      {shown.undo && (
        <form action={restoreTrip} onSubmit={() => setShown(null)}>
          <input type="hidden" name="data" value={shown.undo} />
          <button type="submit">{l.undo}</button>
        </form>
      )}
      {!big && <button type="button" className="t-x" aria-label={l.close} onClick={() => setShown(null)}>×</button>}
    </div>
  );
}
