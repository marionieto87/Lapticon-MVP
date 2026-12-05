"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { FlightPath, type Kit } from "./FlightPath";

// Like the cover: the section pins while you scroll. Big captions travel up
// with the scroll (the section title first, then each step), one leaving as
// the next arrives, while the paper plane flies the route frame by frame and
// lands as a sombrero vueltiao on the last step. Full panels follow.
export function FlightStory({ from, to, eyebrow, title, lead, steps, kit = "hat", cta, alt }: {
  from: string; to: string; kit?: Kit; eyebrow: string; title: string; lead: string; steps: { t: string; d: string }[];
  // the call to action stays on screen for the whole flight
  cta?: { href: string; label: string }; alt?: { href: string; label: string };
}) {
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = stage.current!;
    const win = el.querySelector<HTMLElement>(".fs-caps")!;
    const caps = Array.from(el.querySelectorAll<HTMLElement>(".fs-cap"));
    const n = caps.length;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const size = () => el.style.setProperty("--hh", `${document.querySelector("header")?.getBoundingClientRect().height ?? 0}px`);
    size();
    if (still) { el.classList.add("still"); el.dispatchEvent(new CustomEvent("fsprogress", { detail: 1 })); return; }
    let cur = -1, raf = 0;
    const target = () => {
      const r = el.getBoundingClientRect();
      return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
    };
    const draw = (p: number) => {
      // a short hold at both ends, then the captions move at scroll speed
      const pos = Math.min(1, Math.max(0, (p - 0.04) / 0.9)) * (n - 1);
      const gap = win.clientHeight * 0.62;
      caps.forEach((c, i) => {
        const d = i - pos, o = Math.max(0, 1 - Math.abs(d) * 1.25);
        c.style.transform = `translateY(calc(-50% + ${d * gap}px))`;
        c.style.opacity = String(o);
        c.style.visibility = o < 0.02 ? "hidden" : "visible";
      });
      // the plane waits on the title, then flies through the steps
      el.dispatchEvent(new CustomEvent("fsprogress", { detail: Math.min(1, Math.max(0, (pos - 0.55) / (n - 1.55))) }));
    };
    const tick = () => {
      raf = 0;
      const t = target();
      cur = cur < 0 ? t : cur + (t - cur) * 0.16;
      if (Math.abs(t - cur) < 0.0005) cur = t;
      draw(cur);
      if (cur !== t) raf = requestAnimationFrame(tick);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const resize = () => { size(); cur = -1; on(); };
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", resize);
    // wait a frame so the flight strip is listening
    raf = requestAnimationFrame(tick);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", resize); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div className="fs" ref={stage}>
      <div className="fs-sticky">
        <div className="wrap fs-grid">
          <div className="fs-caps">
            <div className="fs-cap fs-title">
              <p className="eyebrow">{eyebrow}</p>
              <h2>{title}</h2>
              <p>{lead}</p>
            </div>
            {steps.map((s, i) => (
              <div className="fs-cap" key={i}>
                <span className="fs-n">{String(i + 1).padStart(2, "0")}</span>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </div>
            ))}
          </div>
          <div className="fs-fly"><FlightPath from={from} to={to} story kit={kit} /></div>
        </div>
        {cta && (
          <div className="fs-dock">
            <Link className="btn btn-main" href={cta.href}>{cta.label}</Link>
            {alt && <Link className="fs-dock-alt" href={alt.href}>{alt.label}</Link>}
          </div>
        )}
      </div>
    </div>
  );
}
