"use client";

import { useEffect, useRef, useState } from "react";
import type { Dict, Lang } from "@/lib/i18n";
import { formatAmount, routeCategories } from "@/lib/i18n";
import { MIA_FEE, isRoute, routeDesc, routeName, routes, withCities, type Route } from "@/lib/data";
import { Icon } from "@/components/app/Icon";

export type Prefill = {
  route: Route; title: string; description: string; category: string;
  length_cm: string; width_cm: string; height_cm: string; weight_kg: string;
  item_value: string; item_currency: string; pickup_mode: string; offer_cad: string;
  photo_path: string | null; photo_url: string | null;
};

const DRAFT = "lapticon-borrador-encargo";
const SENT = "lapticon-borrador-enviado";
// C4 quick sizes, in cm (largo × ancho × alto)
const SIZES = { envelope: [30, 22, 2], shoebox: [33, 20, 12], medium: [40, 30, 20] } as const;
type Size = keyof typeof SIZES | "custom";

export function RequestForm({ t, lang, action, minDate, initialRoute, prefill, perKg, hadError }: {
  t: Dict; lang: Lang; action: (fd: FormData) => Promise<void>; minDate: string;
  initialRoute: Route; prefill: Prefill | null; perKg: number | null; hadError: boolean;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState(1);
  const [route, setRoute] = useState<Route>(initialRoute);
  const [category, setCategory] = useState(prefill?.category ?? (initialRoute === "MIA-BOG" ? "tech" : "sweets"));
  const [preview, setPreview] = useState<string | null>(prefill?.photo_url ?? null);
  const [prevPhoto, setPrevPhoto] = useState<string | null>(prefill?.photo_path ?? null);
  const [photoError, setPhotoError] = useState(false);
  const [size, setSize] = useState<Size>(prefill ? "custom" : "shoebox");
  const [dims, setDims] = useState<string[]>(prefill ? [prefill.length_cm, prefill.width_cm, prefill.height_cm] : SIZES.shoebox.map(String));
  const [weight, setWeight] = useState(prefill?.weight_kg ?? "");
  const [value, setValue] = useState(prefill?.item_value ?? "");
  const [sending, setSending] = useState(false);
  const mia = route === "MIA-BOG";
  const cats = routeCategories[route] as readonly string[];

  // Draft: restore once (not when copying a request), save on every change.
  useEffect(() => {
    try {
      if (sessionStorage.getItem(SENT) && !hadError) localStorage.removeItem(DRAFT);
      sessionStorage.removeItem(SENT);
      const raw = prefill ? null : localStorage.getItem(DRAFT);
      if (!raw) return;
      const d = JSON.parse(raw) as Record<string, string>;
      const f = formRef.current!;
      if (isRoute(d.route)) setRoute(d.route);
      if (d.category) setCategory(d.category);
      if (d.size_preset) setSize(d.size_preset as Size);
      setDims([d.length_cm, d.width_cm, d.height_cm].map((v, i) => v || String(SIZES.shoebox[i])));
      if (d.weight_kg) setWeight(d.weight_kg);
      if (d.item_value) setValue(d.item_value);
      for (const name of ["title", "description", "item_currency", "pickup_mode", "needed_by", "offer_cad"]) {
        const el = f.elements.namedItem(name) as HTMLInputElement | null;
        if (el && d[name]) el.value = d[name];
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const saveDraft = () => {
    try {
      const fd = new FormData(formRef.current!);
      const d: Record<string, string> = {};
      fd.forEach((v, k) => { if (typeof v === "string" && !["terms", "medicine_rules", "photo_prev"].includes(k)) d[k] = v; });
      localStorage.setItem(DRAFT, JSON.stringify(d));
    } catch {}
  };
  const clearDraft = () => {
    try { localStorage.removeItem(DRAFT); } catch {}
    window.location.href = `/app/encargos/nuevo${route === "BOG-YUL" ? "" : `?ruta=${route}`}`;
  };

  const pickRoute = (r: Route) => {
    setRoute(r);
    const list = routeCategories[r] as readonly string[];
    if (!list.includes(category)) setCategory(list[0]);
  };
  const pickSize = (s: Size) => {
    setSize(s);
    if (s !== "custom") setDims(SIZES[s].map(String));
  };
  const onPhoto = (file?: File) => {
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setPrevPhoto(null);
    setPhotoError(false);
  };

  // The photo is optional (main, Dec 4): it can be removed after picking it.
  const clearPhoto = () => {
    if (fileRef.current) fileRef.current.value = "";
    setPreview(null);
    setPrevPhoto(null);
    setPhotoError(false);
  };
  /** Check only the fields of the step on screen before moving on. */
  const validStep = (n: number) => {
    const box = formRef.current!.querySelector<HTMLElement>(`[data-step="${n}"]`)!;
    for (const el of Array.from(box.querySelectorAll<HTMLInputElement>("input, select, textarea"))) {
      if (!el.checkValidity()) { el.reportValidity(); return false; }
    }
    return true;
  };
  const go = (n: number) => {
    if (n > step && !validStep(step)) return;
    setStep(n);
    formRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  const valueNum = Number(value.replace(",", "."));
  const fee = mia && valueNum > 0 ? Math.round(valueNum * MIA_FEE * 100) / 100 : 0;
  const weightNum = Number(weight.replace(",", "."));

  return (
    <form
      ref={formRef}
      action={action}
      onChange={saveDraft}
      onSubmit={(e) => {
        if (![1, 2, 3].every(validStep)) { e.preventDefault(); return; }
        try { sessionStorage.setItem(SENT, "1"); } catch {}
        setSending(true);
      }}
      className="card stack req-form"
      noValidate={false}
    >
      {/* C3 progress */}
      <div className="steps-head">
        <span className="eyebrow">{t.step_of.replace("{n}", String(step))}</span>
        <b>{[t.step1, t.step2, t.step3][step - 1]}</b>
        <div className="progress" aria-hidden="true"><span style={{ width: `${(step / 3) * 100}%` }} /></div>
      </div>
      <input type="hidden" name="route" value={route} />

      <div data-step="1" hidden={step !== 1} className="stack">
        {/* F1 route */}
        <fieldset className="route-pick">
          <legend className="field">{t.route_label}</legend>
          {routes.map((r) => (
            <label key={r} className={`route-opt${route === r ? " on" : ""}`}>
              <input type="radio" name="route_pick" value={r} checked={route === r} onChange={() => pickRoute(r)} />
              <b>{routeName(t, r)}</b>
              <small>{routeDesc(t, r)}</small>
            </label>
          ))}
        </fieldset>
        <label className="field" htmlFor="title">{t.r_title}
          <input id="title" name="title" placeholder={mia ? "Ej.: AirPods Pro 2, sellados" : t.r_title_ph} maxLength={120} required defaultValue={prefill?.title} />
        </label>
        <label className="field" htmlFor="category">{t.filter_category}
          <select id="category" name="category" value={category} onChange={(e) => setCategory(e.target.value)}>
            {cats.map((c) => <option key={c} value={c}>{t[`cat_${c as "other"}`]}</option>)}
          </select>
        </label>
        {/* C1 + C2 photo */}
        <div className="field">
          <span>{t.r_photo} <span className="opt">{t.optional}</span></span>
          <div className={`photo-pick${photoError ? " has-error" : ""}`}>
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="" className="photo-thumb" />
            ) : (
              <span className="photo-thumb empty"><Icon name="plus" size={28} /></span>
            )}
            <div className="stack" style={{ gap: 4 }}>
              <label htmlFor="photo" className="btn btn-ghost btn-sm photo-btn" tabIndex={0}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileRef.current?.click(); } }}>
                {preview ? t.photo_change : t.photo_add}
              </label>
              {(preview || prevPhoto) && (
                <button type="button" className="file-clear" onClick={clearPhoto}>{t.r_photo_remove}</button>
              )}
              <small className="hint">{prevPhoto ? t.photo_prev : t.r_photo_hint}</small>
            </div>
            <input ref={fileRef} id="photo" name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1}
              onChange={(e) => onPhoto(e.target.files?.[0])} />
            {prevPhoto && <input type="hidden" name="photo_prev" value={prevPhoto} />}
          </div>
          {photoError && <small className="field-error" role="alert">{t.photo_required}</small>}
        </div>
        <label className="field" htmlFor="description">{t.r_desc}
          <textarea id="description" name="description" placeholder={withCities(t.r_desc_ph, route)} maxLength={1000} defaultValue={prefill?.description} />
        </label>
      </div>

      <div data-step="2" hidden={step !== 2} className="stack">
        {/* C4 sizes */}
        <fieldset className="size-pick">
          <legend className="field">{t.r_size}</legend>
          {(["envelope", "shoebox", "medium", "custom"] as const).map((s) => (
            <label key={s} className={`size-opt${size === s ? " on" : ""}`}>
              <input type="radio" name="size_preset" value={s} checked={size === s} onChange={() => pickSize(s)} />
              <b>{{ envelope: t.size_envelope, shoebox: t.size_shoebox, medium: t.size_medium, custom: t.size_custom }[s]}</b>
              {s !== "custom" && <small>{SIZES[s].join(" × ")} cm</small>}
            </label>
          ))}
        </fieldset>
        <div className="grid-3" hidden={size !== "custom"}>
          {(["length_cm", "width_cm", "height_cm"] as const).map((name, i) => (
            <label key={name} className="field" htmlFor={name}><small>{[t.r_length, t.r_width, t.r_height][i]}</small>
              <input id={name} name={name} type="number" min="1" step="0.5" required value={dims[i]}
                onChange={(e) => setDims(dims.map((d, j) => (j === i ? e.target.value : d)))} />
            </label>
          ))}
        </div>
        <div className={mia ? "grid-2" : "grid-3 form-money"}>
          <label className="field" htmlFor="weight_kg">{t.r_weight}
            <input id="weight_kg" name="weight_kg" type="number" min="0.1" max="23" step="0.1" required value={weight} onChange={(e) => setWeight(e.target.value)} />
          </label>
          <label className="field" htmlFor="item_value">{mia ? t.mia_value : t.r_value}
            <input id="item_value" name="item_value" type="number" min={mia ? 1 : 0} step="1" required={mia} value={value} onChange={(e) => setValue(e.target.value)} />
          </label>
          {mia ? (
            <input type="hidden" name="item_currency" value="USD" />
          ) : (
            <label className="field" htmlFor="item_currency">{t.r_currency}
              <select key={route} id="item_currency" name="item_currency" defaultValue={prefill?.item_currency === "CAD" || (!prefill && route === "YUL-BOG") ? "CAD" : "COP"}>
                <option value="COP">COP</option>
                <option value="CAD">CAD</option>
              </select>
            </label>
          )}
        </div>
      </div>

      <div data-step="3" hidden={step !== 3} className="stack">
        {mia ? (
          <input type="hidden" name="pickup_mode" value="traveler_buys" />
        ) : (
          <label className="field" htmlFor="pickup_mode">{withCities(t.r_pickup, route)}
            <select id="pickup_mode" name="pickup_mode" defaultValue={prefill?.pickup_mode ?? "either"}>
              <option value="requester_delivers">{t.pickup_requester_delivers}</option>
              <option value="traveler_buys">{t.pickup_traveler_buys}</option>
              <option value="either">{t.pickup_either}</option>
            </select>
          </label>
        )}
        <div className="grid-2">
          <label className="field" htmlFor="needed_by">{withCities(t.r_needed_by, route)}
            <input id="needed_by" name="needed_by" type="date" min={minDate} required />
          </label>
          {!mia && (
            <label className="field" htmlFor="offer_cad">{t.r_offer}
              <input id="offer_cad" name="offer_cad" type="number" min="0" step="1" required defaultValue={prefill && prefill.route !== "MIA-BOG" ? prefill.offer_cad : undefined} />
              {/* C5 guide from real offers */}
              <small>
                {perKg
                  ? `${t.offer_guide.replace("{n}", String(perKg))}${weightNum > 0 ? " " + t.offer_guide_for.replace("{kg}", weightNum.toLocaleString(lang)).replace("{n}", String(Math.max(1, Math.round(perKg * weightNum)))) : ""}`
                  : t.offer_hint}
              </small>
            </label>
          )}
        </div>
        {/* G4 total before publishing */}
        {mia && (
          <div className="total-box">
            <input type="hidden" name="offer_cad" value={fee || ""} />
            <span className="hint">{t.mia_note}</span>
            {valueNum > 0 && (
              <>
                <b className="total">{t.mia_total.replace("{total}", formatAmount(valueNum + fee, "", lang).trim())}</b>
                <span className="hint">
                  {t.mia_total_detail.replace("{value}", formatAmount(valueNum, "", lang).trim()).replace("{fee}", formatAmount(fee, "", lang).trim())}
                </span>
              </>
            )}
          </div>
        )}

        {category === "medicine" && (
          <div className="warnbox">
            <b>{t.med_rules_title}</b>
            <span>{t.med_rules}</span>
            <span>{t.med_rules_list}</span>
            <label className="check" htmlFor="medicine_rules">
              <input id="medicine_rules" name="medicine_rules" type="checkbox" required />
              <span>{t.med_label}</span>
            </label>
          </div>
        )}

        <label className="check" htmlFor="terms">
          <input id="terms" name="terms" type="checkbox" required />
          <span>{t.terms_label}</span>
        </label>
      </div>

      <div className="step-nav">
        {step > 1 && <button type="button" className="btn btn-ghost" onClick={() => go(step - 1)}>{t.prev}</button>}
        {step < 3 ? (
          <button type="button" className="btn btn-main" onClick={() => go(step + 1)}>{t.next}</button>
        ) : (
          <button className="btn btn-main" type="submit" disabled={sending}>{t.publish}</button>
        )}
      </div>
      {!prefill && (
        <p className="hint draft-note">{t.draft_saved} <button type="button" className="link-btn" onClick={clearDraft}>{t.draft_clear}</button></p>
      )}
    </form>
  );
}
