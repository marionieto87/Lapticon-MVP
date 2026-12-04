"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { FlightPath } from "./FlightPath";

// Like the cover: the section pins while you scroll, the paper plane advances
// frame by frame along the route and the steps appear one at a time; it
// lands and unfolds into the sombrero as the last step shows. After the pin
// the page carries on with the full panels.
export function FlightStory({ from, to, head, steps }: {
  from: string; to: string; head: ReactNode; steps: { t: string; d: string }[];
}) {
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stage.current!;
    const caps = Array.from(el.querySelectorAll<HTMLElement>(".fs-step"));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) { el.classList.add("still"); return; }
    let raf = 0, last = -1;
    const tick = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      // steps split the flight; the last one shows as it touches down and unfolds
      const n = caps.length, land = 0.66;
      const i = p >= land ? n - 1 : Math.min(n - 2, Math.floor((p / land) * (n - 1)));
      if (i !== last) { caps.forEach((c, k) => c.classList.toggle("on", k === i)); last = i; }
    };
    // the sticky header stays on top, so the pinned part sits just under it
    const size = () => el.style.setProperty("--hh", `${document.querySelector("header")?.getBoundingClientRect().height ?? 0}px`);
    size();
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const resize = () => { size(); on(); };
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", resize);
    tick();
    return () => { removeEventListener("scroll", on); removeEventListener("resize", resize); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div className="fs" ref={stage}>
      <div className="fs-sticky">
        <div className="wrap">
          {head}
          <FlightPath from={from} to={to} story />
          <ol className="fs-steps">
            {steps.map((s, i) => (
              <li className={`fs-step${i === 0 ? " on" : ""}`} key={i}>
                <span className="fs-n">{i + 1}<small>/{steps.length}</small></span>
                <div><b>{s.t}</b><span>{s.d}</span></div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
