"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

// Scroll-driven cover: a paper plane drops in from above the header and folds
// into each product (suitcase, documents, AirPods, Chocorramo, watch) like
// origami; the product plays its clip, folds back into the plane, and the plane
// spirals down to the next one. The open suitcase closes the sequence with the
// traveler pitch. Frames live in /public/cine (hd/sm clips, o/os folds, sp spiral).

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

// every source frame is used: 192 per product clip, every frame of each origami
// fold and of the spiral; phones get the same frames at 960px. Neighbouring frames
// are blended, so the motion stays continuous at any scroll speed.
const N_CLIP = 192, N_SP = 121;
const SEQ = ["m", "d", "a", "c", "r"] as const;
type Seq = (typeof SEQ)[number];
const N_ORI: Record<Seq, number> = { m: 169, d: 145, a: 145, c: 169, r: 169 };
// how far the paper plane itself moves sideways in each frame of the spiral clip
// (fraction of the frame width), so the flight can be widened over the captions
// where each spiral frame sits on an even-speed clock (from the plane's own sideways motion),
// so the flight never rushes through one turn and then hangs still
const SPT = [0.0, 0.0022, 0.0044, 0.0065, 0.0087, 0.0109, 0.0131, 0.0152, 0.0174, 0.0196, 0.0221, 0.0244, 0.0268, 0.0299, 0.0333, 0.0368, 0.0407, 0.0447, 0.049, 0.054, 0.0588, 0.0628, 0.0657, 0.0686, 0.0736, 0.081, 0.0882, 0.0981, 0.1101, 0.1238, 0.1394, 0.1567, 0.1736, 0.1907, 0.2067, 0.2213, 0.2349, 0.2481, 0.2592, 0.2704, 0.2776, 0.2869, 0.2951, 0.3006, 0.3057, 0.3153, 0.3225, 0.333, 0.3423, 0.3528, 0.3652, 0.3812, 0.398, 0.4128, 0.4301, 0.4451, 0.4602, 0.4756, 0.4914, 0.5075, 0.5235, 0.5397, 0.5556, 0.5714, 0.587, 0.602, 0.6166, 0.6308, 0.6437, 0.6557, 0.6666, 0.6773, 0.6865, 0.6952, 0.7011, 0.7044, 0.7069, 0.7139, 0.7244, 0.7376, 0.753, 0.7694, 0.787, 0.8046, 0.8215, 0.8382, 0.852, 0.866, 0.8822, 0.8958, 0.9095, 0.9164, 0.9189, 0.9214, 0.9286, 0.9341, 0.9373, 0.9408, 0.9487, 0.9522, 0.955, 0.9578, 0.9602, 0.9625, 0.9648, 0.9671, 0.9694, 0.9715, 0.9737, 0.9759, 0.9781, 0.9802, 0.9825, 0.9847, 0.9868, 0.9891, 0.9912, 0.9934, 0.9956, 0.9978, 1.0];
const OX = [0.0, 0.0, -0.0, -0.0, -0.0, -0.0, -0.0, -0.0, -0.0, -0.0001, -0.0007, -0.0006, -0.0002, 0.0015, 0.0037, 0.0062, 0.0093, 0.0127, 0.0167, 0.0218, 0.0266, 0.03, 0.0314, 0.0301, 0.025, 0.0154, 0.0062, -0.0081, -0.0261, -0.0472, -0.0719, -0.0997, -0.1268, -0.1542, -0.1796, -0.2024, -0.2235, -0.2437, -0.26, -0.2766, -0.2858, -0.299, -0.31, -0.3038, -0.2984, -0.3119, -0.3026, -0.2874, -0.2742, -0.259, -0.2402, -0.2148, -0.1879, -0.1646, -0.1368, -0.1133, -0.0895, -0.0652, -0.0403, -0.0147, 0.0107, 0.0365, 0.0618, 0.0867, 0.1115, 0.1349, 0.1578, 0.1799, 0.1996, 0.2176, 0.2337, 0.2493, 0.2622, 0.2742, 0.2673, 0.2693, 0.27, 0.2787, 0.2634, 0.243, 0.2188, 0.1926, 0.1642, 0.1359, 0.1089, 0.0822, 0.0609, 0.0392, 0.0134, -0.0076, -0.0288, -0.0374, -0.0368, -0.0362, -0.0269, -0.0207, -0.019, -0.0164, -0.0059, -0.0036, -0.0023, -0.0013, -0.0008, -0.0006, -0.0004, -0.0001, -0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0001, 0.0001, 0.0001, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0001];
// the visible objects sit between these fractions of the frame width; the picture
// is placed so that band stays clear of the captions on the left and the rail on the right
const CL = 0.195, CR = 0.883;
// on phones each product gets its own fit: where its frames (fold included, at the zoom
// they are drawn) reach across the 16:9 picture, so the widest moment of each one
// (the open envelope, the watch strap, the open Chocoramo) stays on screen and centred
const EXT: Record<Seq, [number, number]> = { m: [0.184, 0.778], d: [0.094, 0.903], a: [0.312, 0.741], c: [0.204, 0.777], r: [0.125, 0.906] };

// the story, in scroll units: the paper plane folds into each product, the product
// plays, rewinds, folds back into the plane, and the plane spirals down to the next one
type Seg = { k: "rest" | "ori" | "clip" | "rew" | "orr" | "fly" | "exit" | "end"; i: number; a: number; b: number };
const SEGS: Seg[] = (() => {
  const out: Seg[] = [];
  let u = 0;
  const add = (k: Seg["k"], i: number, len: number) => { out.push({ k, i, a: u, b: u + len }); u += len; };
  add("rest", 0, 0.06);
  SEQ.forEach((_, i) => {
    // the first fold (plane into suitcase) plays on its own when the page opens
    if (i > 0) add("ori", i, 1.2);
    add("clip", i, 1.3); add("rew", i, 0.6); add("orr", i, 1.0);
    if (i < SEQ.length - 1) add("fly", i, 1.5);
  });
  add("exit", 4, 0.55); add("end", 5, 0.5);
  return out.map((s) => ({ ...s, a: s.a / u, b: s.b / u }));
})();
const segAt = (x: number) => SEGS.find((s) => x < s.b) ?? SEGS[SEGS.length - 1];
// the timeline ends just after the last caption settles, so leaving the cover
// is one short scroll instead of a long stretch that looks like the page's end
const END = 0.95;
// scroll progress to land on when a chapter label is clicked
const JUMP = [0, ...SEQ.slice(1).map((_, i) => SEGS.find((s) => s.k === "ori" && s.i === i + 1)!.a), SEGS[SEGS.length - 1].a].map((v) => v * END);

export function CinematicHero({ t, sendHref, travelHref, ctaSend, ctaTravel }: { t: CineCopy; sendHref: string; travelHref: string; ctaSend: string; ctaTravel: string }) {
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const flyRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const stage = stageRef.current!;
    const cv = canvasRef.current!;
    const cx = cv.getContext("2d")!;
    const fly = flyRef.current!;
    const fx = fly.getContext("2d")!;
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

    // every picture sequence: product clips (m, d, …), origami folds (om, od, …) and the spiral (sp)
    type FrameSet = { n: number; url: (k: number) => string };
    const p3 = (n: number) => String(n).padStart(3, "0");
    const SETS: Record<string, FrameSet> = {};
    for (const s of SEQ) {
      SETS[s] = { n: N_CLIP, url: (k) => `/cine/${small ? "sm" : "hd"}/${s}${p3(k)}.webp` };
      SETS["o" + s] = { n: N_ORI[s], url: (k) => `/cine/${small ? "os" : "o"}/${s}${p3(k)}.webp` };
    }
    SETS.sp = { n: N_SP, url: (k) => `/cine/sp/${p3(k)}.webp` };
    const imgs: Record<string, HTMLImageElement[]> = {};
    const ready: Record<string, boolean[]> = {};
    let alive = true;
    for (const [id, st] of Object.entries(SETS)) {
      imgs[id] = []; ready[id] = new Array(st.n).fill(false);
      for (let k = 0; k < st.n; k++) { const im = new Image(); im.decoding = "async"; imgs[id][k] = im; }
    }
    // the plane alone and its floor shadow alone, so the shadow can fade while the plane moves
    const plane = new Image(); plane.decoding = "async"; let planeOk = false;
    const shadow = new Image(); shadow.decoding = "async"; let shadowOk = false;
    // load order like Apple's pages: the first fold and the key frames of every
    // sequence first, then each one coarse to fine (every 16th, 8th, … frame), so
    // any scroll position always has a nearby frame to show on a slow connection
    const ORDER = SEQ.flatMap((s) => ["o" + s, s]).concat("sp");
    const order: [string, number][] = [];
    const seen = new Set<string>();
    const push = (id: string, k: number) => { const key = id + k; if (!seen.has(key)) { seen.add(key); order.push([id, k]); } };
    // the first fold plays on its own right after the drop, so all of it comes first
    for (const step of [4, 2, 1]) for (let k = 0; k < SETS.om.n; k += step) push("om", k);
    const nOm = order.length;
    for (const id of ORDER) { push(id, 0); push(id, SETS[id].n - 1); }
    for (const step of [16, 8, 4, 2, 1]) for (const id of ORDER) for (let k = 0; k < SETS[id].n; k += step) push(id, k);
    if (still) order.splice(0, order.length, ["m", SETS.m.n - 1]);
    let next = 0, active = 0;
    const pump = () => {
      // while the plane drops in, only its landing picture loads, so nothing decodes mid-flight
      // the first fold's frames load right away, alongside the drop, then everything else
      while (alive && active < (fold < 1 ? (next < nOm ? 6 : 0) : 6) && next < order.length) {
        const [id, k] = order[next++];
        const im = imgs[id][k];
        active++;
        const done = (ok: boolean) => {
          active--;
          if (ok) { ready[id][k] = true; onScroll(); }
          pump();
        };
        im.onload = () => { (im.decode ? im.decode() : Promise.resolve()).then(() => done(true), () => done(true)); };
        im.onerror = () => done(false);
        im.src = SETS[id].url(k);
      }
    };

    const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const sg = (p: number, a: number, b: number) => cl((p - a) / (b - a));
    const eio = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
    const ss = (x: number) => { const v = cl(x); return v * v * (3 - 2 * v); };
    const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
    let W = 0, H = 0, dpr = 1, mob = false, hh = 0, VW = 0, VH = 0;
    // phone layout: caption and picture are stacked as one centred group
    let mTop = 18, mImgY = 0, lastCh = 0, ext: [number, number] = EXT.m;
    const mW = () => Math.min((W * 0.9) / (ext[1] - ext[0]), W * 1.55);
    // desktop: the picture sits between the captions and the chapter rail
    let railX = 0, capR = 0;
    const rail = stage.querySelector<HTMLElement>(".cine-rail");

    // where a 16:9 frame sits at zoom 1
    const rect = () => {
      // phones: the band where the objects move fills the width, so nothing leaves the screen
      if (mob) { const w = mW(), h = (w * 9) / 16; return { x: W / 2 - ((ext[0] + ext[1]) / 2) * w, y: mImgY, w, h }; }
      const L = capR + 28, room = (railX || W) - L;
      const w = Math.min(room / (CR - CL), W * 0.66, H * 1.8), h = (w * 9) / 16;
      return { x: L - CL * w + (room - (CR - CL) * w) / 2, y: (H - h) / 2 + H * 0.03, w, h };
    };
    // the two frames around a position plus how far between them we are; falls
    // back to the nearest frame that has arrived, so the stage is never empty
    type Fr = { a: HTMLImageElement; b: HTMLImageElement | null; f: number };
    const frame = (id: string, x: number): Fr | null => {
      const n = SETS[id].n, r = ready[id], a = imgs[id];
      const pos = cl(x) * (n - 1), k0 = Math.floor(pos), f = pos - k0;
      if (r[k0]) return { a: a[k0], b: f > 0.02 && k0 + 1 < n && r[k0 + 1] ? a[k0 + 1] : null, f };
      const k = Math.round(pos);
      for (let d = 1; d < n; d++) { if (k - d >= 0 && r[k - d]) return { a: a[k - d], b: null, f: 0 }; if (k + d < n && r[k + d]) return { a: a[k + d], b: null, f: 0 }; }
      return null;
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
      const sm = (v: number) => { const t = Math.min(1, Math.max(0, (v + r) / (2 * r))); return t * t * (3 - 2 * t); };
      const ax = new Float32Array(FW), ay = new Float32Array(FH);
      for (let x = 0; x < FW; x++) ax[x] = sm(x - 110 * fs) * sm(FW - 110 * fs - x);
      for (let y = 0; y < FH; y++) ay[y] = sm(y - 80 * fs) * sm(FH - 80 * fs - y);
      for (let y = 0, i = 3; y < FH; y++) for (let x = 0; x < FW; x++, i += 4) d[i] = 255 * ax[x] * ay[y];
      mx.putImageData(img, 0, 0);
    }

    // one frame on the page; the Chocoramo clip has its own dark-cut frames, drawn smaller with "darken"
    const layer = (fr: Fr | null, alpha = 1, z = 1, darken = false) => {
      if (!fr || alpha <= 0) return;
      const R = rect();
      const w = R.w * z, h = R.h * z, x = R.x + (R.w - w) / 2, y = R.y + (R.h - h) / 2;
      tx.globalCompositeOperation = "copy"; tx.drawImage(fr.a, 0, 0, FW, FH);
      if (fr.b) { tx.globalCompositeOperation = "source-over"; tx.globalAlpha = fr.f; tx.drawImage(fr.b, 0, 0, FW, FH); tx.globalAlpha = 1; }
      tx.globalCompositeOperation = "destination-in"; tx.drawImage(mask, 0, 0);
      cx.globalAlpha = alpha;
      if (darken) cx.globalCompositeOperation = "darken";
      cx.drawImage(tmp, x, y, w, h);
      cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over";
    };
    // the flying plane is drawn on its own canvas above the header and the captions
    let flyTop = 0;
    // where the plane was drawn last, so the drop only clears that patch
    let dirty: [number, number, number, number][] = [];
    // the plane and shadow pictures are full 1280×720 frames that are mostly empty: crop each
    // once to what it shows, so every frame of the flight copies a small bitmap instead
    const crops = new Map<HTMLImageElement, { c: HTMLCanvasElement; x: number; y: number }>();
    const crop = (im: HTMLImageElement) => {
      let e = crops.get(im);
      if (e) return e;
      const w = im.naturalWidth, h = im.naturalHeight, t = document.createElement("canvas");
      t.width = w; t.height = h;
      const tc = t.getContext("2d")!; tc.drawImage(im, 0, 0);
      const d = tc.getImageData(0, 0, w, h).data;
      let x0 = w, y0 = h, x1 = 0, y1 = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 2) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < x0) { x0 = 0; y0 = 0; x1 = w - 1; y1 = h - 1; }
      const c = document.createElement("canvas"); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1;
      c.getContext("2d")!.drawImage(t, x0, y0, c.width, c.height, 0, 0, c.width, c.height);
      e = { c, x: x0 / w, y: y0 / h }; crops.set(im, e);
      return e;
    };
    const sprite = (im: HTMLImageElement | null, dx: number, dy: number, alpha = 1) => {
      if (!im || alpha <= 0) return;
      const R = rect();
      fx.globalAlpha = alpha;
      if (im === plane || im === shadow) {
        const e = crop(im), sx = R.w / im.naturalWidth;
        const X = R.x + dx + e.x * R.w, Y = flyTop + R.y + dy + e.y * R.h, w = e.c.width * sx, h = e.c.height * sx;
        fx.drawImage(e.c, X, Y, w, h);
        dirty.push([X - 2, Y - 2, w + 4, h + 4]);
      } else fx.drawImage(im, R.x + dx, flyTop + R.y + dy, R.w, R.h);
      fx.globalAlpha = 1;
    };
    // cubic Hermite through keys (time, x, y, vx, vy) in px and px per unit time
    type Key = [number, number, number, number, number];
    const herm = (K: Key[], t: number): [number, number] => {
      for (let i = 0; i < K.length - 1; i++) {
        const [t0, x0, y0, vx0, vy0] = K[i], [t1, x1, y1, vx1, vy1] = K[i + 1];
        if (t <= t1) {
          const h = t1 - t0, u = (t - t0) / h, u2 = u * u, u3 = u2 * u;
          const a = 2 * u3 - 3 * u2 + 1, b = u3 - 2 * u2 + u, c = -2 * u3 + 3 * u2, d = u3 - u2;
          return [a * x0 + b * h * vx0 + c * x1 + d * h * vx1, a * y0 + b * h * vy0 + c * y1 + d * h * vy1];
        }
      }
      const L = K[K.length - 1]; return [L[1], L[2]];
    };

    const target = () => { const r = stage.getBoundingClientRect(); return cl((hh - r.top) / (r.height - H)) * END; };
    // the wheel and the finger move the page in jumps, so the picture eases toward
    // the scroll position (like GSAP's "scrub") instead of snapping to it
    let cur = -1;
    const progress = () => (cur < 0 ? target() : cur);
    // the opening: the plane drops in from above the header on its own, once
    let introT0 = -1, intro = still ? 1 : 0, settled = false;
    // …and then folds into the suitcase on its own; scrolling starts from the suitcase
    let foldT0 = -1, fold = still ? 1 : 0, dropEnd = -1;
    const FOLD_MS = 3100;
    // the fold clip glides as a plane for its first ~40 % and changes in the middle third:
    // pass the glide quickly and give the plane-to-suitcase change (white to teal) most of the time
    const FK = [[0, 0], [0.2, 0.42], [0.85, 0.72], [1, 1]];
    const foldPos = (u: number) => {
      const v = 0.5 * u + 0.5 * ss(u);
      for (let i = 1; i < FK.length; i++) if (v <= FK[i][0]) return lerp(FK[i - 1][1], FK[i][1], (v - FK[i - 1][0]) / (FK[i][0] - FK[i - 1][0]));
      return 1;
    };
    // the drop starts once the page has painted and the fonts have swapped, so no layout work lands mid-flight
    const INTRO_MS = 2000;
    (document.fonts?.ready ?? Promise.resolve()).then(() => requestAnimationFrame(() => requestAnimationFrame(() => { settled = true; size(); onScroll(); })));

    // the opening drop alone: only the plane's own canvas changes, so nothing else is repainted
    let stagePainted = false;
    const dropPlane = (k: number) => {
      // the drop: from above the header, across the title, onto its spot
      const u = intro * 39;
      const [dx, dy] = herm([[0, -380, -900, 10, 26], [26, -260, -120, 14, 10], [39, 0, 0, 2, 4]], u);
      const sx = mob ? 0.45 : 1;
      if (shadowOk) sprite(shadow, dx * k * 1.36 * 0.7 * sx, 0, ss((intro - 0.6) / 0.4));
      if (planeOk) sprite(plane, dx * k * 1.36 * sx, dy * k * 1.36);
    };
    function draw() {
      const p = still ? 0 : progress();
      const q = p / END;
      const sgm = segAt(q), x = sg(q, sgm.a, sgm.b);
      if (!still && sgm.k === "rest" && intro < 1 && stagePainted) {
        fx.setTransform(dpr, 0, 0, dpr, 0, 0);
        for (const d of dirty) fx.clearRect(d[0], d[1], d[2], d[3]);
        dirty = [];
        dropPlane(rect().w / 1280);
        return;
      }
      stagePainted = sgm.k === "rest" && intro < 1;
      // captions: one per product, the closing line last; during a flight the page
      // seems to scroll, so the old caption slides up and the next one comes in from below
      const D = H * (mob ? 0.5 : 0.55);
      const capOp = caps.map(() => 0), capDy = caps.map(() => 0);
      if (sgm.k === "fly" || sgm.k === "exit") {
        const e = eio(x), i = sgm.i;
        // on phones both captions sit in the same spot, so they must not overlap
        capOp[i] = 1 - ss(x / (mob ? 0.4 : 0.55)); capDy[i] = -D * e;
        capOp[i + 1] = mob ? ss((x - 0.5) / 0.4) : ss((x - 0.3) / 0.6); capDy[i + 1] = D * (1 - e);
      } else capOp[Math.min(sgm.i, caps.length - 1)] = 1;
      if (mob) {
        let sw = 0, sh = 0;
        capOp.forEach((o, i) => { if (o > 0) { sw += o; sh += o * caps[i].offsetHeight; } });
        if (sw > 0) lastCh = sh / sw;
        const sq = SEQ[Math.min(sgm.i, 4)];
        if (sgm.k === "fly") { const a = EXT[sq], b = EXT[SEQ[sgm.i + 1]], e = eio(x); ext = [lerp(a[0], b[0], e), lerp(a[1], b[1], e)]; }
        else ext = sgm.k === "exit" || sgm.k === "end" ? EXT.m : EXT[sq];
        const h = (mW() * 9) / 16;
        // the feathered frame shows roughly its middle 80 %, and the dock needs ~96px at the bottom
        mTop = Math.max(18, (H - 96 - (lastCh + h * 0.78)) / 2);
        mImgY = mTop + lastCh + 6 - h * 0.06;
      }
      cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.imageSmoothingQuality = "high";
      cx.fillStyle = "#F2F1EF"; cx.fillRect(0, 0, W, H);
      fx.setTransform(dpr, 0, 0, dpr, 0, 0); fx.clearRect(0, 0, VW, VH); fx.imageSmoothingQuality = "high"; dirty = [];
      flyTop = cv.getBoundingClientRect().top;
      const R = rect(), k = R.w / 1280;
      const s = SEQ[Math.min(sgm.i, 4)];
      // Chocoramo: its clip is drawn at 74 %, so its fold shrinks to that size as it closes
      const oz = (v: number) => (s === "c" ? lerp(1, 0.74, ss(v)) : 1);

      if (still) layer(frame("m", 1));
      else if (sgm.k === "rest") {
        if (intro >= 1) layer(frame("om", fold < 1 ? foldPos(fold) : 1));
        else {
          dropPlane(k);
        }
      }
      else if (sgm.k === "ori") layer(frame("o" + s, x), 1, oz(x));
      else if (sgm.k === "clip") layer(frame(s, sg(x, 0.005, 0.98)), 1, s === "c" ? 0.74 : 1, s === "c");
      else if (sgm.k === "rew") layer(frame(s, 1 - eio(x)), 1, s === "c" ? 0.74 : 1, s === "c");
      else if (sgm.k === "orr") layer(frame("o" + s, 1 - x), 1, oz(1 - x));
      else if (sgm.k === "fly") {
        const u = eio(x);
        let j = 0;
        while (j < N_SP - 1 && SPT[j + 1] <= u) j++;
        if (j < N_SP - 1 && u - SPT[j] > (SPT[j + 1] - SPT[j]) / 2) j++;
        let im: HTMLImageElement | null = ready.sp[j] ? imgs.sp[j] : null;
        if (!im) { const fr = frame("sp", x); im = fr ? fr.a : null; }
        // the clip already swings the plane; widen the swing so it passes over the next title
        // (on phones the swing is damped instead, so the plane stays on the narrow screen)
        // …and drop it: the page scrolls up under it, so it sinks and the camera catches up
        sprite(im, OX[j] * (mob ? -0.4 : 0.6) * R.w, H * (mob ? 0.22 : 0.3) * Math.sin(Math.PI * x));
      } else if (sgm.k === "exit") {
        const [dx, dy] = herm([[0, 0, 0, 0, -6], [14, -60, -60, -4, 4], [44, -200, VH / k, -4, 60]], x * 44);
        if (shadowOk) sprite(shadow, dx * k * 0.7, 0, 1 - ss(x / 0.25));
        sprite(planeOk ? plane : null, dx * k, dy * k);
      } else layer(frame("m", 1), ss(x / 0.6), lerp(1.08, 1, eio(x)));

      caps.forEach((e, i) => {
        const o = still ? (i === 0 ? 1 : 0) : capOp[i];
        e.style.top = mob ? `${mTop}px` : "";
        e.style.opacity = String(o);
        e.style.visibility = o < 0.02 ? "hidden" : "visible";
        const dy = capDy[i] + (1 - o) * 14 * (capDy[i] < 0 ? 0 : 1);
        e.style.transform = mob ? `translateY(${dy}px)` : `translateY(calc(-50% + ${dy}px))`;
      });
      // a frame can still reach the rail: fade it out before the rail
      if (!mob && railX) {
        const g = cx.createLinearGradient(railX - 48, 0, railX, 0);
        g.addColorStop(0, "rgba(242,241,239,0)"); g.addColorStop(1, "#F2F1EF");
        cx.fillStyle = g; cx.fillRect(railX - 48, 0, W - railX + 48, H);
      }
      const chapIdx = sgm.k === "end" ? 5 : sgm.k === "fly" && x > 0.5 ? sgm.i + 1 : Math.min(sgm.i, 4);
      dots.forEach((d, i) => { d.classList.toggle("on", i === chapIdx); d.setAttribute("aria-current", i === chapIdx ? "step" : "false"); });
      hint.style.opacity = String(1 - sg(p, 0, 0.02));
      bar.style.transform = `scaleX(${p / END})`;
      // the floating call to action stays on while the products play
      // (from the start: it is the cover's only pair of buttons)
      const exit = SEGS.find((g) => g.k === "exit")!.a;
      dock.classList.toggle("on", q < exit);
    }

    const size = () => {
      // the site header stays on top, so the stage sits just under it
      hh = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
      stage.style.setProperty("--hh", `${hh}px`);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; mob = W < 760;
      VW = fly.clientWidth; VH = fly.clientHeight;
      fly.width = VW * dpr; fly.height = VH * dpr;
      const cr = cv.getBoundingClientRect();
      railX = !mob && rail && rail.offsetParent ? rail.getBoundingClientRect().left - cr.left - 24 : 0;
      capR = mob ? 0 : Math.max(...caps.map((c) => c.offsetLeft + c.offsetWidth));
      stagePainted = false;
      draw();
    };
    let raf = 0;
    const tick = (now: number) => {
      raf = 0;
      const t = target();
      if (cur < 0 || still) cur = t;
      else cur += (t - cur) * (small ? 0.14 : 0.2);
      if (Math.abs(t - cur) < 0.0004) cur = t;
      // the opening drop runs on its own clock, and is skipped once the reader has scrolled on
      let more = false;
      if (fold < 1) {
        if (cur / END > SEGS[0].b) intro = fold = 1;
        else if (intro < 1) {
          if (planeOk && ready.om[0] && settled) { if (introT0 < 0) introT0 = now; intro = Math.min(1, (now - introT0) / INTRO_MS); }
          more = true;
        } else {
          // the fold starts as soon as the drop lands: it needs every 4th frame (the rest fill in
          // while it plays), and never holds the plane still for more than a moment
          if (foldT0 < 0) {
            if (dropEnd < 0) dropEnd = now;
            let ok = true;
            for (let k = 0; k < SETS.om.n; k += 4) if (!ready.om[k]) { ok = false; break; }
            if (ok || now - dropEnd > 150) foldT0 = now;
          }
          if (foldT0 >= 0) fold = Math.min(1, (now - foldT0) / FOLD_MS);
          more = fold < 1;
        }
        pump();
      }
      draw();
      if (cur !== t || more) raf = requestAnimationFrame(tick);
    };
    function onScroll() { if (!raf) raf = requestAnimationFrame(tick); }
    plane.onload = () => { const ok = () => { crop(plane); planeOk = true; onScroll(); }; (plane.decode ? plane.decode() : Promise.resolve()).then(ok, ok); };
    plane.src = "/cine/sp/plane.webp";
    shadow.onload = () => { crop(shadow); shadowOk = true; onScroll(); };
    shadow.src = "/cine/sp/shadow.webp";
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", size);
    size();
    pump();
    onScroll();
    return () => { alive = false; removeEventListener("scroll", onScroll); removeEventListener("resize", size); cancelAnimationFrame(raf); };
  }, []);

  const jump = (i: number) => {
    const el = stageRef.current;
    if (!el) return;
    const sticky = el.querySelector<HTMLElement>(".cine-sticky")!;
    const headerH = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: top - headerH + (JUMP[i] / END) * (el.offsetHeight - sticky.offsetHeight), behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <section className="cine" ref={stageRef} aria-label={t.hero_title}>
      {/* outside the sticky stage, whose stacking context would keep the plane under the header */}
      <canvas ref={flyRef} className="cine-fly" aria-hidden="true" />
      <div className="cine-sticky">
        <canvas ref={canvasRef} aria-hidden="true" />
        <div className="cine-cap">
          <h1>{t.hero_title}</h1>
          <p className="cine-lead">{t.hero_lead}</p>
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
