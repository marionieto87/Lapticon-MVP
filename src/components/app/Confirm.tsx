"use client";

import { useRef } from "react";

/** D3: one tap opens a short question; the action only runs after "Sí". */
export function ConfirmButton({ action, fields, label, title, text, yes, no, quiet = false }: {
  action: (fd: FormData) => Promise<void>;
  fields: Record<string, string>;
  label: string; title: string; text: string; yes: string; no: string; quiet?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className={quiet ? "link-danger" : "btn btn-ghost"} onClick={() => ref.current?.showModal()}>{label}</button>
      <dialog ref={ref} className="sheet" aria-label={title}>
        <h2>{title}</h2>
        <p>{text}</p>
        <form action={action} className="sheet-actions">
          {Object.entries(fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
          <button type="button" className="btn btn-ghost" onClick={() => ref.current?.close()}>{no}</button>
          <button type="submit" className="btn btn-danger">{yes}</button>
        </form>
      </dialog>
    </>
  );
}
