"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

// Scroll-driven cover: the suitcase opens, then each product plays its own
// short clip (documents, AirPods, Chocorramo, watch) and the open suitcase
// closes the sequence with the traveler pitch. Frames live in /public/cine.

export type CineCopy = {
  hero_eyebrow: string;
  hero_title: string;
  hero_lead: string;
  docs_eyebrow: string;
  docs_title: string;
  docs_lead: string;
  tech_eyebrow: string;
  tech_title: string;
  tech_lead: string;
  sweet_eyebrow: string;
  sweet_title: string;
  sweet_lead: string;
  watch_eyebrow: string;
  watch_title: string;
  watch_lead: string;
  end_eyebrow: string;
  end_title: string;
  end_lead: string;
  cta_send: string;
  cta_travel_q: string;
  cta_travel: string;
  cta_send_q: string;
  hint: string;
  skip: string;
  chapters: string[];
};

// computers get 192 frames per clip (the 24 fps clips with motion-interpolated
// in-betweens); phones keep 96 frames at 640px so memory stays low. Both blend
// between neighbouring frames, so the motion stays continuous at any scroll speed.
const N_FULL = 192, N_SMALL = 96;
const SEQ = ["m", "d", "a", "c", "r"] as const;
type Seq = (typeof SEQ)[number];
// where each item sits inside the open suitcase (last frame), for the zoom-in
const PT: Partial<Record<Seq, [number, number]>> = { d: [0.66, 0.55], a: [0.51, 0.64], r: [0.58, 0.6] };
// caption windows on the 0..1 scroll progress: [fade in start, fully in, fade out start]
// scroll progress to land on when a chapter label is clicked
const JUMP = [0, 0.29, 0.465, 0.635, 0.8, 0.95];
const CAP: [number, number, number][] = [
  [-1, 0, 0.12], [0.22, 0.24, 0.35], [0.4, 0.42, 0.52], [0.57, 0.59, 0.69], [0.74, 0.76, 0.85], [0.9, 0.92, 2],
];

export function CinematicHero({ t, sendHref, travelHref, ctaSend, ctaTravel }: { t: CineCopy; sendHref: string; travelHref: string; ctaSend: string; ctaTravel: string }) {
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const stage = stageRef.current!;
    const cv = canvasRef.current!;
    const cx = cv.getContext("2d")!;
    const caps = Array.from(stage.querySelectorAll<HTMLElement>(".cine-cap"));
    const dots = Array.from(stage.querySelectorAll<HTMLElement>(".cine-rail button"));
    const hint = stage.querySelector<HTMLElement>(".cine-hint")!;
    const bar = stage.querySelector<HTMLElement>(".cine-bar i")!;
    const dock = stage.querySelector<HTMLElement>(".cine-dock")!;

    // reduced motion: one still screen (open suitcase + first caption), no scrubbing
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) stage.classList.add("still");
    const small = window.matchMedia("(max-width: 759px)").matches ||
      !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const N = small ? N_SMALL : N_FULL;
    const dir = small ? "/cine/sm/" : "/cine/hd/";
    const digits = small ? 2 : 3;
    const imgs: Record<string, HTMLImageElement[]> = {};
    const ready: Record<string, boolean[]> = {};
    const pad = (n: number) => String(n).padStart(digits, "0");
    let alive = true;
    for (const s of SEQ) {
      imgs[s] = [];
      ready[s] = new Array(N).fill(false);
      for (let k = 0; k < N; k++) { const im = new Image(); im.decoding = "async"; im.dataset.s = s; imgs[s][k] = im; }
    }
    // load order like Apple's pages: key frames of every clip first, then each clip
    // coarse to fine (every 8th, 4th, 2nd, then all), so any scroll position
    // always has a nearby frame to show, even on a slow connection
    const order: [Seq, number][] = [];
    const seen = new Set<string>();
    const push = (s: Seq, k: number) => { const id = s + k; if (!seen.has(id)) { seen.add(id); order.push([s, k]); } };
    push("m", 0); push("m", N - 1);
    for (const s of SEQ) { push(s, 0); push(s, N - 1); }
    for (const step of [16, 8, 4, 2, 1]) for (const s of SEQ) for (let k = 0; k < N; k += step) push(s, k);
    if (still) order.splice(0, order.length, ["m", N - 1]);
    let next = 0, active = 0;
    const pump = () => {
      while (alive && active < 6 && next < order.length) {
        const [s, k] = order[next++];
        const im = imgs[s][k];
        active++;
        const done = (ok: boolean) => {
          active--;
          if (ok) { ready[s][k] = true; onScroll(); }
          pump();
        };
        im.onload = () => { (im.decode ? im.decode() : Promise.resolve()).then(() => done(true), () => done(true)); };
        im.onerror = () => done(false);
        im.src = `${dir}${s}${pad(k)}.webp`;
      }
    };

    const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const sg = (p: number, a: number, b: number) => cl((p - a) / (b - a));
    const eio = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
    const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
    let W = 0, H = 0, dpr = 1, mob = false, hh = 0;
    // phone layout: caption and picture are stacked as one centred group
    let mTop = 18, mImgY = 0, lastCh = 0;
    // desktop: the picture keeps clear of the chapter rail on the right
    let railX = 0;
    const rail = stage.querySelector<HTMLElement>(".cine-rail");

    // where a 16:9 frame sits at zoom 1
    const rect = () => {
      if (mob) { const w = W * 1.55, h = (w * 9) / 16; return { x: (W - w) / 2 - W * 0.02, y: mImgY, w, h }; }
      const L = W * 0.37, room = (railX || W) - L;
      // the feathered frame shows about its middle 84 %, so it may be a bit wider than the room
      const w = Math.min(W * 0.66, H * 1.8, room / 0.84), h = (w * 9) / 16;
      return { x: L + (room - w) / 2, y: (H - h) / 2 + H * 0.03, w, h };
    };
    // the two frames around the scroll position plus how far between them we are;
    // falls back to the nearest frame that has arrived, so the stage is never empty
    type Fr = { a: HTMLImageElement; b: HTMLImageElement | null; f: number; s: Seq };
    const near = (s: Seq, k: number) => {
      const r = ready[s];
      for (let d = 0; d < N; d++) { if (k - d >= 0 && r[k - d]) return k - d; if (k + d < N && r[k + d]) return k + d; }
      return -1;
    };
    const frame = (s: Seq, x: number): Fr | null => {
      const pos = cl(x) * (N - 1), k0 = Math.floor(pos), f = pos - k0;
      const r = ready[s], a = imgs[s];
      if (r[k0]) return { a: a[k0], b: f > 0.02 && k0 + 1 < N && r[k0 + 1] ? a[k0 + 1] : null, f, s };
      const k = near(s, Math.round(pos));
      if (k >= 0) return { a: a[k], b: null, f: 0, s };
      return s === "m" ? null : frame("m", 1);
    };

    // feathered mask so every frame melts into the page, whatever its zoom
    const FW = small ? 960 : 1280, FH = small ? 540 : 720, fs = FW / 1280;
    const tmp = document.createElement("canvas"); tmp.width = FW; tmp.height = FH;
    const tx = tmp.getContext("2d")!;
    tx.imageSmoothingQuality = "high";
    const mask = document.createElement("canvas"); mask.width = FW; mask.height = FH;
    // Built pixel by pixel: Safari ignores ctx.filter, so a blurred rect came out as a hard crop on iPhones.
    {
      const mx = mask.getContext("2d")!, img = mx.createImageData(FW, FH), d = img.data, r = 92 * fs;
      const ss = (v: number) => { const t = Math.min(1, Math.max(0, (v + r) / (2 * r))); return t * t * (3 - 2 * t); };
      const ax = new Float32Array(FW), ay = new Float32Array(FH);
      for (let x = 0; x < FW; x++) ax[x] = ss(x - 110 * fs) * ss(FW - 110 * fs - x);
      for (let y = 0; y < FH; y++) ay[y] = ss(y - 80 * fs) * ss(FH - 80 * fs - y);
      for (let y = 0, i = 3; y < FH; y++) for (let x = 0; x < FW; x++, i += 4) d[i] = 255 * ax[x] * ay[y];
      mx.putImageData(img, 0, 0);
    }

    const layer = (fr: Fr | null, alpha: number, z = 1, f: [number, number] = [0.5, 0.5], pull = 0) => {
      if (!fr || alpha <= 0) return;
      const R = rect();
      const sweet = fr.s === "c";
      if (sweet) z *= 0.74;
      const fx = R.x + f[0] * R.w, fy = R.y + f[1] * R.h;
      const ox = lerp(fx, R.x + R.w / 2, pull), oy = lerp(fy, R.y + R.h / 2, pull);
      const w = R.w * z, h = R.h * z, x = ox - (fx - R.x) * z, y = oy - (fy - R.y) * z;
      tx.globalCompositeOperation = "copy"; tx.drawImage(fr.a, 0, 0, FW, FH);
      if (fr.b) { tx.globalCompositeOperation = "source-over"; tx.globalAlpha = fr.f; tx.drawImage(fr.b, 0, 0, FW, FH); tx.globalAlpha = 1; }
      tx.globalCompositeOperation = "destination-in"; tx.drawImage(mask, 0, 0);
      cx.globalAlpha = alpha;
      if (sweet) cx.globalCompositeOperation = "darken";
      cx.drawImage(tmp, x, y, w, h);
      cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over";
    };

    // the timeline ends just after the last caption settles, so leaving the cover
    // is one short scroll instead of a long stretch that looks like the page's end
    const END = 0.935;
    const target = () => { const r = stage.getBoundingClientRect(); return cl((hh - r.top) / (r.height - H)) * END; };
    // the wheel and the finger move the page in jumps, so the picture eases toward
    // the scroll position (like GSAP's "scrub") instead of snapping to it
    let cur = -1;
    const progress = () => (cur < 0 ? target() : cur);

    function draw() {
      const p = still ? 0 : progress();
      const ops = CAP.map(([a, b, c]) => Math.min(sg(p, a, b), 1 - sg(p, c, c + 0.02)));
      if (mob) {
        let sw = 0, sh = 0;
        ops.forEach((o, i) => { if (o > 0) { sw += o; sh += o * caps[i].offsetHeight; } });
        if (sw > 0) lastCh = sh / sw;
        const h = (W * 1.55 * 9) / 16;
        // the feathered frame shows roughly its middle 80 %, and the dock needs ~96px at the bottom
        mTop = Math.max(18, (H - 96 - (lastCh + h * 0.78)) / 2);
        mImgY = mTop + lastCh + 6 - h * 0.06;
      }
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.imageSmoothingQuality = "high";
      cx.fillStyle = "#F2F1EF"; cx.fillRect(0, 0, W, H);
      const M = frame("m", 1);
      const Z = 2.5;
      // zoom into the item in the suitcase, then play its clip
      const chap = (s: Seq, a0: number, a1: number, b1: number) => {
        if (p >= a0 && p < a1) { const k = eio(sg(p, a0, a1)); layer(M, 1 - sg(k, 0.3, 0.55), lerp(1, Z, k), PT[s], k); layer(frame(s, 0), sg(k, 0.6, 1), lerp(0.8, 1, k)); return true; }
        if (p >= a1 && p < b1) { layer(frame(s, sg(p, a1 + 0.005, b1 - 0.02)), 1); return true; }
        return false;
      };
      // one clip fades out completely before the next fades in
      const xf = (s1: Seq, s2: Seq, a: number, b: number) => {
        if (p >= a && p < b) { const k = eio(sg(p, a, b)); layer(frame(s1, 1), 1 - sg(k, 0, 0.45), lerp(1, 0.9, k)); layer(frame(s2, 0), sg(k, 0.55, 1), lerp(1.1, 1, k)); return true; }
        return false;
      };
      const back = (s: Seq, a: number, b: number) => {
        if (p >= a && p < b) { const k = eio(sg(p, a, b)); layer(frame(s, 1), 1 - sg(k, 0, 0.4), lerp(1, 0.85, k)); layer(M, sg(k, 0.55, 1), lerp(1.25, 1, k)); return true; }
        return false;
      };
      if (still) layer(frame("m", 1), 1);
      else if (p < 0.17) layer(frame("m", sg(p, 0, 0.14)), 1);
      else chap("d", 0.17, 0.22, 0.36) || xf("d", "a", 0.36, 0.4) || chap("a", 0.4, 0.4, 0.53) || xf("a", "c", 0.53, 0.57) ||
        chap("c", 0.57, 0.57, 0.7) || xf("c", "r", 0.7, 0.74) || chap("r", 0.74, 0.74, 0.86) || back("r", 0.86, 0.9) || layer(M, 1);

      caps.forEach((e, i) => {
        const o = ops[i];
        e.style.top = mob ? `${mTop}px` : "";
        e.style.opacity = String(o);
        e.style.visibility = o < 0.02 ? "hidden" : "visible";
        const dy = (1 - o) * 14;
        e.style.transform = mob ? `translateY(${dy}px)` : `translateY(calc(-50% + ${dy}px))`;
      });
      // a zoomed frame can still grow past the room: fade it out before the rail
      if (!mob && railX) {
        const g = cx.createLinearGradient(railX - 48, 0, railX, 0);
        g.addColorStop(0, "rgba(242,241,239,0)"); g.addColorStop(1, "#F2F1EF");
        cx.fillStyle = g; cx.fillRect(railX - 48, 0, W - railX + 48, H);
      }
      const chapIdx = p < 0.17 ? 0 : p < 0.38 ? 1 : p < 0.55 ? 2 : p < 0.72 ? 3 : p < 0.88 ? 4 : 5;
      dots.forEach((d, i) => { d.classList.toggle("on", i === chapIdx); d.setAttribute("aria-current", i === chapIdx ? "step" : "false"); });
      hint.style.opacity = String(1 - sg(p, 0, 0.03));
      bar.style.transform = `scaleX(${p / END})`;
      // the floating call to action shows while the product clips play
      dock.classList.toggle("on", p > 0.13 && p < 0.88);
    }

    const size = () => {
      // the site header stays on top, so the stage sits just under it
      hh = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
      stage.style.setProperty("--hh", `${hh}px`);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; mob = W < 760;
      railX = !mob && rail && rail.offsetParent ? rail.getBoundingClientRect().left - cv.getBoundingClientRect().left - 24 : 0;
      draw();
    };
    let raf = 0;
    const tick = () => {
      raf = 0;
      const t = target();
      if (cur < 0 || still) cur = t;
      else cur += (t - cur) * (small ? 0.14 : 0.2);
      if (Math.abs(t - cur) < 0.0004) cur = t;
      draw();
      if (cur !== t) raf = requestAnimationFrame(tick);
    };
    function onScroll() { if (!raf) raf = requestAnimationFrame(tick); }
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", size);
    size();
    pump();
    return () => { alive = false; removeEventListener("scroll", onScroll); removeEventListener("resize", size); cancelAnimationFrame(raf); };
  }, []);

  const jump = (i: number) => {
    const el = stageRef.current;
    if (!el) return;
    const sticky = el.querySelector<HTMLElement>(".cine-sticky")!;
    const headerH = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: top - headerH + JUMP[i] * (el.offsetHeight - sticky.offsetHeight), behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <section className="cine" ref={stageRef} aria-label={t.hero_title}>
      <div className="cine-sticky">
        <canvas ref={canvasRef} aria-hidden="true" />
        <div className="cine-cap">
          <p className="cine-eyebrow">{t.hero_eyebrow}</p>
          <h1>{t.hero_title}</h1>
          <p className="cine-lead">{t.hero_lead}</p>
          <div className="cine-ctas">
            <Link className="btn btn-main" href={sendHref}>{t.cta_send}</Link>
            <Link className="cine-link" href={travelHref}>{t.cta_travel_q}</Link>
          </div>
        </div>
        <div className="cine-cap"><p className="cine-eyebrow">{t.docs_eyebrow}</p><h2>{t.docs_title}</h2><p className="cine-lead">{t.docs_lead}</p></div>
        <div className="cine-cap"><p className="cine-eyebrow">{t.tech_eyebrow}</p><h2>{t.tech_title}</h2><p className="cine-lead">{t.tech_lead}</p></div>
        <div className="cine-cap"><p className="cine-eyebrow">{t.sweet_eyebrow}</p><h2>{t.sweet_title}</h2><p className="cine-lead">{t.sweet_lead}</p></div>
        <div className="cine-cap"><p className="cine-eyebrow">{t.watch_eyebrow}</p><h2>{t.watch_title}</h2><p className="cine-lead">{t.watch_lead}</p></div>
        <div className="cine-cap">
          <p className="cine-eyebrow">{t.end_eyebrow}</p>
          <h2>{t.end_title}</h2>
          <p className="cine-lead">{t.end_lead}</p>
          <div className="cine-ctas">
            <Link className="btn btn-main" href={travelHref}>{t.cta_travel}</Link>
            <Link className="cine-link" href={sendHref}>{t.cta_send_q}</Link>
          </div>
        </div>
        <div className="cine-bar" aria-hidden="true"><i /></div>
        <a className="cine-skip" href="#como">{t.skip}</a>
        <div className="cine-hint" aria-hidden="true">{t.hint}<i /></div>
        <nav className="cine-rail" aria-label={t.hero_title}>
          {t.chapters.map((c, i) => (
            <button key={c} type="button" onClick={() => jump(i)}><span>{c}</span></button>
          ))}
        </nav>
        <div className="cine-dock">
          <Link className="btn btn-main" href={sendHref}>{ctaSend}</Link>
          <Link className="cine-dock-alt" href={travelHref}>{ctaTravel}</Link>
        </div>
      </div>
    </section>
  );
}
