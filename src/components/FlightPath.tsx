"use client";
import { useEffect, useRef } from "react";

// A strip between blocks where Carlos's paper plane (frames cut from his
// video) flies the route as the strip crosses the screen. Landing: it
// touches down and unfolds into a sombrero vueltiao. Takeoff: the hat folds
// back into the plane and it climbs away. Only transform, opacity and a
// small canvas change; with reduced motion it rests on the final frame.
const D = "M 0 30 C 260 18, 560 40, 760 96 S 880 150, 940 150 L 1020 150";
// each kit is a clip cut from Carlos's videos: the first `fly` frames fly,
// the rest land and unfold (sombrero for Bogotá → Montreal, earbuds for Miami → Bogotá)
const KITS = {
  hat: { dir: "/cine/avion/", n: 78, fly: 34 },
  buds: { dir: "/cine/audifonos/", n: 96, fly: 30 },
} as const;
export type Kit = keyof typeof KITS;

const cache: Partial<Record<Kit, HTMLImageElement[]>> = {};
const frames = (kit: Kit) => {
  const k = KITS[kit];
  return (cache[kit] ??= Array.from({ length: k.n }, (_, i) => {
    const im = new Image(); im.decoding = "async"; im.src = `${k.dir}${String(i).padStart(2, "0")}.webp`; return im;
  }));
};

export function FlightPath({ from, to, mode = "land", story = false, kit = "hat" }: { from: string; to: string; mode?: "land" | "takeoff"; story?: boolean; kit?: Kit }) {
  const box = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const trail = useRef<SVGPathElement>(null);
  const plane = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = box.current!, p = path.current!, tr = trail.current!, cv = plane.current!;
    const cx = cv.getContext("2d")!;
    const imgs = frames(kit);
    const { n: N, fly: FLY } = KITS[kit];
    const len = p.getTotalLength();
    tr.style.strokeDasharray = `${len}`;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const land = mode === "land";
    let cur = 0, raf = 0, intro = !story, shown = -1;
    const paint = (i: number) => {
      // nearest frame that has arrived, so the plane never blinks out
      for (let d = 0; d < N; d++) {
        for (const k of [i - d, i + d]) {
          const im = imgs[k];
          if (im && im.complete && im.naturalWidth) {
            if (k !== shown) { cx.clearRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height); shown = k; }
            return;
          }
        }
      }
    };
    const place = (t: number) => {
      // landing flies the route until 72 % and unfolds on the runway after;
      // takeoff folds up on the runway first and then climbs away (mirrored)
      const fly = land ? Math.min(1, t / 0.72) : Math.max(0, (t - 0.28) / 0.72);
      const k = land ? fly : 1 - fly;
      const f = land
        ? (t < 0.72 ? Math.round(fly * (FLY - 1)) : FLY + Math.round(((t - 0.72) / 0.28) * (N - 1 - FLY)))
        : (t < 0.28 ? N - 1 - Math.round((t / 0.28) * (N - 1 - FLY)) : Math.round((1 - fly) * (FLY - 1)));
      const w = el.clientWidth, h = el.clientHeight;
      const a = p.getPointAtLength(len * k);
      const x = land ? (a.x * w) / 1200 : w - (a.x * w) / 1200;
      cv.style.transform = `translate(${x}px, ${(a.y * h) / 180}px) translate(-50%, -78%)`;
      // the plane fades in where the route starts and out where it leaves the strip
      cv.style.opacity = `${land ? Math.min(1, fly / 0.08) : Math.min(1, (1 - fly) / 0.12)}`;
      tr.style.strokeDashoffset = `${land ? len * (1 - k) : -len * k}`;
      paint(Math.min(N - 1, Math.max(0, f)));
    };
    // inside a pinned story the flight follows the pinned stage instead
    const pin = story ? el.closest<HTMLElement>(".fs") : null;
    const target = () => {
      if (pin) {
        const r = pin.getBoundingClientRect();
        return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight) / 0.92));
      }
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
    // redraw when frames arrive
    imgs.forEach((im) => { if (!im.complete) im.addEventListener("load", () => { shown = -1; on(); }, { once: true }); });
    if (pin) {
      // the pinned story drives the flight itself, already eased
      let last = 0;
      const drive = (e: Event) => { last = (e as CustomEvent<number>).detail; place(still ? 1 : last); };
      pin.addEventListener("fsprogress", drive);
      imgs.forEach((im) => { if (!im.complete) im.addEventListener("load", () => { shown = -1; place(still ? 1 : last); }, { once: true }); });
      place(still ? 1 : 0);
      return () => pin.removeEventListener("fsprogress", drive);
    }
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    tick();
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, [mode, story, kit]);

  return (
    <div className={`flight flight-${mode} flight-${kit}${story ? " flight-story" : ""}`} ref={box} aria-hidden="true">
      <svg viewBox="0 0 1200 180" preserveAspectRatio="none">
        <path d={D} className="flight-route" vectorEffect="non-scaling-stroke" />
        <path d={D} className="flight-trail" ref={trail} vectorEffect="non-scaling-stroke" />
        <path d={D} ref={path} fill="none" stroke="none" />
        <line x1="880" y1="164" x2="1200" y2="164" className="flight-runway" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="flight-code flight-from">{from}</span>
      <span className="flight-code flight-to">{to}</span>
      <canvas className="flight-plane" ref={plane} width={516} height={312} />
    </div>
  );
}
