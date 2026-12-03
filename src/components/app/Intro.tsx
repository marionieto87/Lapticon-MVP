"use client";

import { useEffect, useRef, useState } from "react";

const KEY = "lapticon-intro-visto";

/** F3: three short screens, shown once per device the first time someone opens the app. */
export function Intro({ l }: { l: { label: string; skip: string; next: string; start: string; steps: [string, string][] } }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(0);

  useEffect(() => {
    try {
      if (localStorage.getItem(KEY)) return;
    } catch {
      return;
    }
    ref.current?.showModal();
  }, []);

  const close = () => {
    try { localStorage.setItem(KEY, "1"); } catch {}
    ref.current?.close();
  };
  const last = i === l.steps.length - 1;
  const [title, text] = l.steps[i];
  const art = ["box", "bag", "star"][i];

  return (
    <dialog ref={ref} className="sheet intro" aria-label={l.label} onCancel={close}>
      <div className={`intro-art art-${art}`} aria-hidden="true">
        <svg width={56} height={56} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d={{
            box: "M3 7.5 12 3l9 4.5v9L12 21l-9-4.5zM3 7.5 12 12l9-4.5M12 12v9",
            bag: "M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M4 7h16v13H4zM9 11v6M15 11v6",
            star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z",
          }[art]} />
        </svg>
      </div>
      <div className="dots" aria-hidden="true">{l.steps.map((_, n) => <span key={n} className={n === i ? "on" : ""} />)}</div>
      <h2>{title}</h2>
      <p>{text}</p>
      <div className="sheet-actions">
        <button type="button" className="btn btn-ghost" onClick={close}>{l.skip}</button>
        <button type="button" className="btn btn-main" onClick={() => (last ? close() : setI(i + 1))}>{last ? l.start : l.next}</button>
      </div>
    </dialog>
  );
}
