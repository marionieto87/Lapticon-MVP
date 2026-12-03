"use client";

import { useEffect, useState } from "react";

type Mode = "light" | "dark" | "system";
const KEY = "lapticon-theme";

/** Runs before paint (root layout) so the page never flashes the wrong theme. */
export const themeScript = `try{var m=localStorage.getItem("${KEY}");if(m==="light"||m==="dark")document.documentElement.dataset.theme=m}catch(e){}`;

/** F2: Claro / Oscuro / Sistema in the account menu. Default is Sistema, as today. */
export function ThemePicker({ l }: { l: { theme: string; light: string; dark: string; system: string } }) {
  const [mode, setMode] = useState<Mode>("system");
  useEffect(() => {
    try {
      const m = localStorage.getItem(KEY);
      if (m === "light" || m === "dark") setMode(m);
    } catch {}
  }, []);
  const pick = (m: Mode) => {
    setMode(m);
    try {
      if (m === "system") localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, m);
    } catch {}
    if (m === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = m;
  };
  return (
    <div className="menu-row theme-row">
      <svg aria-hidden="true" width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z" /></svg>
      {l.theme}
      <div className="lang" role="group" aria-label={l.theme}>
        {([["light", l.light], ["dark", l.dark], ["system", l.system]] as const).map(([m, label]) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => pick(m)}>{label}</button>
        ))}
      </div>
    </div>
  );
}
