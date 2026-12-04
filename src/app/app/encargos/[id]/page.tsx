import Link from "next/link";
import { notFound } from "next/navigation";
import { LevelBadge, Stars, StatusBadge } from "@/components/Badges";
import { formatAmount, formatMoney, formatShort, type Dict, type Lang } from "@/lib/i18n";
import { getDict } from "@/lib/lang";
import { freeKg, offerCurrency, photoUrl, routeName, routeOf, statsFor, today, tripRoute, withCities, type Request, type Stats, type Trip } from "@/lib/data";
import { ConfirmButton } from "@/components/app/Confirm";
import { Icon } from "@/components/app/Icon";
import { requireUser } from "@/lib/supabase/server";
import { PendingCard } from "@/components/app/PendingCard";
import { pendingFor } from "@/lib/pending";
import { advance, changeDate, rate } from "../actions";

function Person({ label, stats, t, as = "requester" }: { label: string; stats?: Stats; t: Dict; as?: "requester" | "traveler" }) {
  if (!stats) return null;
  return (
    <div className="stack" style={{ gap: 6 }}>
      <span className="eyebrow">{label}</span>
      <div className="person">
        <b>{stats.full_name.split(" ")[0]}</b>
        <LevelBadge stats={stats} t={t} as={as} />
        <Stars stats={stats} t={t} />
      </div>
      <span className="hint">
        {stats.requests_delivered} {stats.requests_delivered === 1 ? t.requests_done_one : t.requests_done} · {stats.trips_delivered} {stats.trips_delivered === 1 ? t.trips_done_one : t.trips_done}
      </span>
    </div>
  );
}

function Step({ id, next, label, ghost = false }: { id: string; next: string; label: string; ghost?: boolean }) {
  return (
    <form action={advance}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="next" value={next} />
      <button className={`btn ${ghost ? "btn-ghost" : "btn-main"}`} type="submit">{label}</button>
    </form>
  );
}

/** D1: wa.me link. Colombian mobiles without country code get +57, Canadian 10-digit numbers +1. */
function waLink(phone: string | null | undefined, text: string) {
  let d = String(phone ?? "").replace(/\D/g, "");
  if (!d) return null;
  if (d.length === 10) d = (d.startsWith("3") ? "57" : "1") + d;
  return `https://wa.me/${d}?text=${encodeURIComponent(text)}`;
}

/** G1: Publicado → Aceptado → Con el viajero → En camino → Entregado, with the date of each step. */
function Timeline({ r, t, lang }: { r: Request; t: Dict; lang: Lang }) {
  const order = ["open", "accepted", "handed_over", "in_transit", "delivered"];
  const at = order.indexOf(r.status);
  const steps: [string, string | null | undefined][] = [
    [t.tl_posted, r.created_at], [t.tl_accepted, r.accepted_at], [t.tl_with, r.handed_over_at],
    [t.tl_transit, r.in_transit_at], [t.tl_delivered, r.delivered_at],
  ];
  return (
    <section className="card timeline-card" aria-labelledby="tl-title">
      <h2 id="tl-title" className="group-title">{t.tl_title}</h2>
      <ol className="timeline">
        {steps.map(([label, date], i) => {
          // Skipped steps (e.g. confirmed before "en camino") still count as done.
          const state = r.status === "cancelled" ? (i === 0 ? "done" : "todo") : i < at || (i === at) ? "done" : "todo";
          return (
            <li key={label} className={`${state}${i === at && r.status !== "cancelled" ? " now" : ""}`}>
              <span className="tl-dot" aria-hidden="true">{state === "done" && <Icon name="check" size={14} />}</span>
              <span className="tl-label">{label}</span>
              {date && state === "done" && <small>{formatShort(date, lang)}</small>}
            </li>
          );
        })}
        {r.status === "cancelled" && (
          <li className="done off"><span className="tl-dot" aria-hidden="true">×</span><span className="tl-label">{t.st_cancelled}</span></li>
        )}
      </ol>
    </section>
  );
}

export default async function RequestDetail({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { t, lang } = await getDict();
  const { supabase, user } = await requireUser();
  const { id } = await params;
  const { error } = await searchParams;

  const { data } = await supabase.from("requests").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const r = data as Request;
  const me = user!.id;
  const isRequester = r.requester_id === me;
  const isTraveler = r.traveler_id === me;
  const stats = await statsFor(supabase, [r.requester_id, r.traveler_id ?? ""]);
  const photo = photoUrl(supabase, r.photo_path);

  const { data: contactRows } = isRequester || isTraveler
    ? await supabase.rpc("contact_for_request", { req: r.id })
    : { data: null };
  const contact = (contactRows as { full_name: string; phone: string | null }[] | null)?.[0];

  const { data: tripRows } = r.status === "open" && !isRequester
    ? await supabase.from("trips").select("*").eq("traveler_id", me).gte("flight_date", today()).lte("flight_date", r.needed_by).order("flight_date")
    : { data: null };
  // Only flights on the request's route (F1); D7 shows the kilos still free.
  const trips = ((tripRows ?? []) as Trip[]).filter((tr) => tripRoute(tr) === routeOf(r));
  const free = await freeKg(supabase, trips);
  // G2: the flight carrying this request already happened but it has not left.
  const { data: myTrip } = r.trip_id && (r.status === "accepted" || r.status === "handed_over") && (isRequester || isTraveler)
    ? await supabase.from("trips").select("*").eq("id", r.trip_id).maybeSingle()
    : { data: null };
  const late = myTrip && (myTrip as Trip).flight_date < today() ? (myTrip as Trip).flight_date : null;
  const expired = r.status === "open" && r.needed_by < today();

  const { data: myRating } = r.status === "delivered" && (isRequester || isTraveler)
    ? await supabase.from("ratings").select("id").eq("request_id", r.id).eq("rater_id", me).maybeSingle()
    : { data: null };
  const ratee = isRequester ? r.traveler_id : r.requester_id;
  const rateeName = ratee ? stats.get(ratee)?.full_name.split(" ")[0] : "";

  const errorText = error === "accept" ? t.err_terms : error === "date" ? t.err_request : error ? t.err_action : null;
  const cur = offerCurrency(r);
  const otherName = (isRequester ? (r.traveler_id ? stats.get(r.traveler_id) : undefined) : stats.get(r.requester_id))?.full_name.split(" ")[0] ?? "";
  const wa = contact ? waLink(contact.phone, t.wa_text.replace("{name}", contact.full_name.split(" ")[0]).replace("{title}", r.title)) : null;
  const next = pendingFor(r, me, rateeName ?? "", Boolean(myRating), t);
  const canAccept = r.status === "open" && !isRequester;

  return (
    <div className="page">
      <Link href={isRequester || isTraveler ? "/app/mis-encargos" : "/app/explorar"} className="hint">← {t.back}</Link>
      {errorText && <p className="error">{errorText}</p>}
      {expired && isRequester && (
        <section className="banner banner-warn stack-sm" id="fecha" aria-labelledby="exp-title">
          <Icon name="calendar" size={20} />
          <div className="stack-sm">
            <div>
              <b id="exp-title">{t.exp_t}</b>
              <p>{t.exp_text.replace("{date}", formatShort(r.needed_by, lang))}</p>
            </div>
            <form action={changeDate} className="row exp-form">
              <input type="hidden" name="id" value={r.id} />
              <label className="field" htmlFor="new_date">{t.exp_date}
                <input id="new_date" name="needed_by" type="date" min={new Date(Date.now() + 864e5).toISOString().slice(0, 10)} required />
              </label>
              <button className="btn btn-main" type="submit">{t.exp_save}</button>
            </form>
          </div>
        </section>
      )}
      {late && (
        <div className="banner banner-warn" role="note">
          <Icon name="plane" size={20} />
          <span>
            <b>{t.late_t}. </b>
            {(isRequester ? t.late_req : t.late_trav).replace("{name}", otherName).replace("{date}", formatShort(late, lang))}
          </span>
        </div>
      )}
      {next && (
        <section className="next-step" aria-label={t.next_step}>
          <PendingCard p={next} t={t} lang={lang} onDetail />
        </section>
      )}
      <div className="detail">
        <div className="stack">
          {photo ? (
            <div className="photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo} alt={r.title} />
            </div>
          ) : (
            // J2: no photo, a short strip with the category instead of an empty box
            <div className={`photo photo-empty cat-${r.category}`}>
              <span className="cat-ico" aria-hidden="true"><Icon name={r.category} size={26} /></span>
              <span>{t[`cat_${r.category}`]}</span>
            </div>
          )}
          {r.description && <p>{r.description}</p>}
        </div>

        <div className="stack action-panel">
          <div className="row" style={{ gap: 6 }}>
            <span className={`badge cat-${r.category}`}>{t[`cat_${r.category}`]}</span>
            <StatusBadge status={r.status} t={t} />
          </div>
          <h1 style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)" }}>{r.title}</h1>
          {/* D6 */}
          <div className="d-price">
            <span className="offer">{formatAmount(Number(r.offer_cad), cur, lang)}</span>
            <small>{t.d_for_favor}</small>
          </div>

          <div className="card">
            <dl className="facts">
              <div><dt>{t.d_weight}</dt><dd>{Number(r.weight_kg).toLocaleString(lang)} kg</dd></div>
              <div><dt>{t.d_size}</dt><dd className="nowrap">{[r.length_cm, r.width_cm, r.height_cm].map(Number).join("\u00a0×\u00a0")}{"\u00a0"}cm</dd></div>
              <div><dt>{t.d_needed_by}</dt><dd>{formatShort(r.needed_by, lang)}</dd></div>
              <div><dt>{t.route_label}</dt><dd>{routeName(t, routeOf(r))}</dd></div>
              {r.item_value !== null && <div><dt>{t.d_value}</dt><dd>{formatMoney(Number(r.item_value), r.item_currency, lang)}</dd></div>}
              <div style={{ gridColumn: "1 / -1" }}>
                <dt>{t.d_pickup}</dt>
                <dd>{r.traveler_buys === null ? { requester_delivers: t.d_delivers, traveler_buys: t.d_buys, either: t.d_either }[r.pickup_mode] : r.traveler_buys ? t.d_buys : t.d_delivers}</dd>
              </div>
            </dl>
          </div>

          <div className="card stack">
            {/* D5: only the other person */}
            {!isRequester && <Person label={t.d_requested_by} stats={stats.get(r.requester_id)} t={t} />}
            {r.traveler_id && !isTraveler && <Person label={t.d_carried_by} stats={stats.get(r.traveler_id)} t={t} as="traveler" />}
            {isRequester && !r.traveler_id && <p className="hint">{t.own_request}</p>}
            {contact && (
              <div className="stack" style={{ gap: 6 }}>
                <span className="eyebrow">{t.d_contact}</span>
                <b>{contact.full_name} · {contact.phone ?? "—"}</b>
                {wa ? (
                  <a className="btn btn-wa" href={wa} target="_blank" rel="noopener noreferrer">
                    <Icon name="chat" size={20} />{t.wa_btn.replace("{name}", contact.full_name.split(" ")[0])}
                  </a>
                ) : (
                  <span className="hint">{t.d_contact_hint}</span>
                )}
              </div>
            )}
          </div>

          {(isRequester || isTraveler) && <Timeline r={r} t={t} lang={lang} />}

          {r.category === "medicine" && (
            <div className="warnbox">
              <b>{t.med_rules_title}</b>
              <span>{t.med_rules}</span>
              <span>{t.med_rules_list}</span>
            </div>
          )}

          {/* Traveler accepts an open request */}
          {/* J3: cancelling is a quiet red link that still asks first */}
          {r.status === "open" && isRequester && (
            <div className="quiet-actions">
              <ConfirmButton quiet action={advance} fields={{ id: r.id, next: "cancelled" }} label={t.act_cancel}
                title={t.confirm_cancel_t} text={t.confirm_cancel} yes={t.confirm_cancel_yes} no={t.confirm_no} />
            </div>
          )}
          {r.status === "open" && !isRequester && (
            <form action={advance} className="card stack" id="aceptar">
              <h2 style={{ fontSize: "1.3rem" }}>{t.accept_title}</h2>
              <input type="hidden" name="id" value={r.id} />
              <input type="hidden" name="next" value="accepted" />
              {trips.length === 0 ? (
                <p className="hint">{t.accept_no_trip} <Link href="/app/viajes/nuevo">{t.app_new_trip}</Link></p>
              ) : (
                <>
                  <label className="field" htmlFor="trip">{t.accept_trip}
                    <select id="trip" name="trip">
                      {trips.map((tr) => {
                        const kg = free.get(tr.id) ?? 0;
                        return (
                          <option key={tr.id} value={tr.id} disabled={kg < Number(r.weight_kg)}>
                            {formatShort(tr.flight_date, lang)} · {t.trip_free.replace("{n}", kg.toLocaleString(lang))}
                          </option>
                        );
                      })}
                    </select>
                  </label>
                  {r.pickup_mode === "either" && (
                    <label className="field" htmlFor="buys">{t.accept_buy}
                      <select id="buys" name="buys" defaultValue="no">
                        <option value="no">{withCities(t.accept_buy_no, routeOf(r))}</option>
                        <option value="yes">{t.accept_buy_yes}</option>
                      </select>
                    </label>
                  )}
                  {r.category === "medicine" && (
                    <label className="check" htmlFor="accept_med">
                      <input id="accept_med" name="accept_med" type="checkbox" required />
                      <span>{t.accept_med}</span>
                    </label>
                  )}
                  <label className="check" htmlFor="accept_check">
                    <input id="accept_check" name="accept_check" type="checkbox" required />
                    <span>{t.accept_check}</span>
                  </label>
                  <button className="btn btn-main" type="submit">{t.accept_btn}</button>
                </>
              )}
            </form>
          )}

          {/* Secondary actions; the main step is in the "next step" card above */}
          {/* D4: no early "Confirmar que lo recibí" while the item waits for the flight */}
          {(isRequester || isTraveler) && r.status === "accepted" && (
            <div className="quiet-actions">
              {isTraveler && !r.traveler_buys && <Step id={r.id} next="handed_over" label={t.act_have_it} ghost />}
              {isTraveler && (
                <ConfirmButton quiet action={advance} fields={{ id: r.id, next: "open" }} label={t.act_release}
                  title={t.confirm_release_t} text={t.confirm_release} yes={t.confirm_release_yes} no={t.confirm_no} />
              )}
              {isRequester && (
                <ConfirmButton quiet action={advance} fields={{ id: r.id, next: "cancelled" }} label={t.act_cancel}
                  title={t.confirm_cancel_t} text={t.confirm_cancel} yes={t.confirm_cancel_yes} no={t.confirm_no} />
              )}
            </div>
          )}
          {/* G3 */}
          {isRequester && (r.status === "delivered" || r.status === "cancelled") && (
            <Link className="btn btn-ghost" href={`/app/encargos/nuevo?desde=${r.id}`}>{t.reorder}</Link>
          )}

          {/* Two-way rating after delivery */}
          {r.status === "delivered" && (isRequester || isTraveler) && ratee && (
            myRating ? (
              <p className="success">{t.rated}</p>
            ) : (
              <form action={rate} className="card stack" id="calificar">
                <h2 style={{ fontSize: "1.3rem" }}>{t.rate_title} {rateeName}</h2>
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="ratee" value={ratee} />
                <div className="stars-input" role="radiogroup" aria-label={t.rate_title}>
                  {/* Flat siblings so the CSS "~" selector can light up lower stars */}
                  {[5, 4, 3, 2, 1].flatMap((n) => [
                    <input key={`i${n}`} id={`star-${n}`} type="radio" name="stars" value={n} required />,
                    <label key={`l${n}`} htmlFor={`star-${n}`} aria-label={`${n}`}>★</label>,
                  ])}
                </div>
                <label className="field" htmlFor="comment">{t.rate_comment}
                  <textarea id="comment" name="comment" maxLength={500} />
                </label>
                <button className="btn btn-main" type="submit">{t.rate_btn}</button>
              </form>
            )
          )}
        </div>
      </div>
      {canAccept && (
        <div className="action-bar only-phone">
          <span className="offer">{formatAmount(Number(r.offer_cad), cur, lang)}</span>
          <a className="btn btn-main" href="#aceptar">{t.accept_title}</a>
        </div>
      )}
    </div>
  );
}
