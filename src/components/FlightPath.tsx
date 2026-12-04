"use client";
import { useEffect, useRef } from "react";

// A strip between blocks where a plane flies its route while the strip
// crosses the screen and touches down (or takes off) at the end. It sits
// apart from the text so it never covers it. Only transform and opacity
// change; with reduced motion the plane rests at the end of the route.
const D = "M 0 30 C 260 18, 560 40, 760 96 S 940 150, 1000 150 L 1130 150";

export function FlightPath({ from, to, mode = "land" }: { from: string; to: string; mode?: "land" | "takeoff" }) {
  const box = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const trail = useRef<SVGPathElement>(null);
  const plane = useRef<HTMLSpanElement>(null);
  const hat = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = box.current!, p = path.current!, tr = trail.current!, pl = plane.current!, ht = hat.current;
    const len = p.getTotalLength();
    tr.style.strokeDasharray = `${len}`;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cur = 0, raf = 0, intro = true;
    const place = (t: number) => {
      // takeoff runs the same route backwards: from the runway up into the sky
      // landing: the paper plane flies the route up to 85 %, then unfolds
      // into a sombrero vueltiao on the runway (the order has arrived)
      const land = mode === "land", u = land ? Math.min(1, Math.max(0, (t - 0.85) / 0.15)) : 0;
      const k = land ? Math.min(1, t / 0.85) : 1 - t;
      const w = el.clientWidth, h = el.clientHeight, sx = w / 1200, sy = h / 180;
      const a = p.getPointAtLength(len * k), b = p.getPointAtLength(Math.min(len, len * k + 2));
      const c = p.getPointAtLength(Math.max(0, len * k - 2));
      // takeoff is drawn mirrored: runway on the left, climbing to the right
      const m = mode === "takeoff", dx = (b.x - c.x) * sx, dy = (b.y - c.y) * sy;
      const ang = (Math.atan2(m ? -dy : dy, dx) * 180) / Math.PI, x = m ? w - a.x * sx : a.x * sx;
      pl.style.transform = `translate(${x}px, ${a.y * sy}px) translate(-50%, -50%) rotate(${ang - u * 25}deg) scale(${1 - 0.7 * u}, ${1 - u})`;
      pl.style.opacity = `${1 - u}`;
      if (ht) {
        const e = p.getPointAtLength(len);
        ht.style.opacity = `${u}`;
        ht.style.transform = `translate(${e.x * sx}px, ${e.y * sy}px) translate(-50%, -82%) perspective(400px) rotateX(${(1 - u) * 75}deg) rotate(${(1 - u) * -30}deg) scale(${0.35 + 0.65 * u})`;
      }
      tr.style.strokeDashoffset = `${mode === "land" ? len * (1 - k) : -len * k}`;
    };
    const target = () => {
      const r = el.getBoundingClientRect(), H = innerHeight;
      return Math.min(1, Math.max(0, (H * 0.95 - r.top) / (H * 0.7)));
    };
    const tick = () => {
      raf = 0;
      const t = target();
      // on load the plane eases in slowly; after that it follows the scroll
      cur = still ? t : cur + (t - cur) * (intro ? 0.03 : 0.15);
      if (Math.abs(t - cur) < 0.0005) { cur = t; intro = false; }
      place(still ? 1 : cur);
      if (cur !== t && !still) raf = requestAnimationFrame(tick);
    };
    const on = () => { if (Math.abs(target() - cur) > 0.2) intro = false; if (!raf) raf = requestAnimationFrame(tick); };
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    tick();
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, [mode]);

  return (
    <div className={`flight flight-${mode}`} ref={box} aria-hidden="true">
      <svg viewBox="0 0 1200 180" preserveAspectRatio="none">
        <path d={D} className="flight-route" vectorEffect="non-scaling-stroke" />
        <path d={D} className="flight-trail" ref={trail} vectorEffect="non-scaling-stroke" />
        <path d={D} ref={path} fill="none" stroke="none" />
        <line x1="960" y1="164" x2="1200" y2="164" className="flight-runway" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="flight-code flight-from">{from}</span>
      <span className="flight-code flight-to">{to}</span>
      <span className="flight-plane" ref={plane}>
        <svg viewBox="-30 -20 58 40" width="46" height="32">
          <path d="M 27 0 L -27 -17 L -9 0 Z" fill="#006884" />
          <path d="M 27 0 L -9 0 L -27 15 Z" fill="#053D57" />
          <path d="M 27 0 L -9 0 L -15 9 Z" fill="#97BCC7" />
        </svg>
      </span>
      {mode === "land" && (
        <span className="flight-hat" ref={hat}>
          {/* origami sombrero vueltiao: cream cane with black woven bands */}
          <svg viewBox="0 0 120 64" width="118" height="63">
            <path d="M 4 50 L 22 41 L 60 37 L 98 41 L 116 50 L 98 58 L 60 61 L 22 58 Z" fill="#EFE4C8" stroke="#1E1B18" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M 16 50 L 30 44 L 60 41.5 L 90 44 L 104 50 L 90 55.5 L 60 57.5 L 30 55.5 Z" fill="none" stroke="#1E1B18" strokeWidth="2.5" />
            <path d="M 28 50 L 38 46 L 60 44.5 L 82 46 L 92 50 L 82 53 L 60 54.5 L 38 53 Z" fill="none" stroke="#1E1B18" strokeWidth="1.5" strokeDasharray="4 3" />
            <path d="M 40 48 L 45 14 L 60 9 L 75 14 L 80 48 L 60 51 Z" fill="#F6EEDB" stroke="#1E1B18" strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M 60 9 L 60 51 L 80 48 L 75 14 Z" fill="#E2D3AE" />
            <path d="M 43 36 L 48 31 L 53 36 L 58 31 L 63 36 L 68 31 L 73 36 L 77 32" fill="none" stroke="#1E1B18" strokeWidth="2.2" />
            <path d="M 44 24 L 76 24" stroke="#1E1B18" strokeWidth="3" />
            <path d="M 46 18 L 74 18" stroke="#1E1B18" strokeWidth="1.5" />
          </svg>
        </span>
      )}
    </div>
  );
}
