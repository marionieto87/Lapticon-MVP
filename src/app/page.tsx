import Link from "next/link";
import { CinematicHero } from "@/components/CinematicHero";
import { Reveal } from "@/components/Reveal";
import { NavSpy } from "@/components/NavSpy";
import { FlightStory } from "@/components/FlightStory";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { getDict } from "@/lib/lang";
import { requireUser } from "@/lib/supabase/server";

export default async function Landing() {
  const { t, lang } = await getDict();
  const { user } = await requireUser();
  const start = user ? "/app" : "/registro";

  return (
    <>
      <SiteHeader t={t} lang={lang} signedIn={!!user} landing />
      <main id="top">
        <CinematicHero
          t={t.cine}
          sendHref={user ? "/app/encargos/nuevo" : start}
          travelHref={user ? "/app/viajes/nuevo" : start}
          ctaSend={t.cine.cta_send}
          ctaTravel={t.cine.cta_travel}
        />

        <section id="como" className="has-story">
          <FlightStory
            from="MIA" to="BOG"
            head={<div className="sec-head">
              <p className="eyebrow">{t.how_eyebrow}</p>
              <h2>{t.how_title}</h2>
              <p>{t.how_lead}</p>
            </div>}
            steps={[{ t: t.s1_t, d: t.s1_d }, { t: t.s2_t, d: t.s2_d }, { t: t.s3_t, d: t.s3_d }, { t: t.s4_t, d: t.s4_d }]}
          />
          <div className="wrap">
            <div className="two">
              <div className="panel">
                <h3>{t.how_send_t} <small>{t.how_send_where}</small></h3>
                <ol className="steps">
                  <li><div><b>{t.s1_t}</b><span>{t.s1_d}</span></div></li>
                  <li><div><b>{t.s2_t}</b><span>{t.s2_d}</span></div></li>
                  <li><div><b>{t.s3_t}</b><span>{t.s3_d}</span></div></li>
                  <li><div><b>{t.s4_t}</b><span>{t.s4_d}</span></div></li>
                </ol>
                <div className="panel-cta"><Link className="btn btn-main" href={user ? "/app/encargos/nuevo" : start}>{t.cine.cta_send}</Link></div>
              </div>
              <div className="panel">
                <h3>{t.how_travel_t} <small>{t.how_travel_where}</small></h3>
                <ol className="steps">
                  <li><div><b>{t.t1_t}</b><span>{t.t1_d}</span></div></li>
                  <li><div><b>{t.t2_t}</b><span>{t.t2_d}</span></div></li>
                  <li><div><b>{t.t3_t}</b><span>{t.t3_d}</span></div></li>
                  <li><div><b>{t.t4_t}</b><span>{t.t4_d}</span></div></li>
                </ol>
                <div className="panel-cta"><Link className="btn btn-ghost" href={user ? "/app/viajes/nuevo" : start}>{t.cine.cta_travel}</Link></div>
              </div>
            </div>
          </div>
        </section>

        <section id="que">
          <div className="wrap">
            <div className="sec-head">
              <p className="eyebrow">{t.what_eyebrow}</p>
              <h2>{t.what_title}</h2>
              <p>{t.what_lead}</p>
            </div>
            <div className="rules">
              <div className="rule ok">
                <span className="pill">{t.ok_pill}</span>
                <ul><li>{t.ok_1}</li><li>{t.ok_2}</li><li>{t.ok_3}</li></ul>
              </div>
              <div className="rule warn">
                <span className="pill">{t.warn_pill}</span>
                <ul><li>{t.warn_1}</li><li>{t.warn_2}</li><li>{t.warn_3}</li></ul>
                <p>{t.warn_note}</p>
              </div>
              <div className="rule no">
                <span className="pill">{t.no_pill}</span>
                <ul><li>{t.no_1}</li><li>{t.no_2}</li><li>{t.no_3}</li></ul>
              </div>
            </div>
            <p className="note">{t.what_note}</p>
          </div>
        </section>

        <section id="montreal" className="has-story">
          <FlightStory
            from="BOG" to="YUL"
            head={<div className="sec-head">
              <p className="eyebrow">{t.m_eyebrow}</p>
              <h2>{t.m_title}</h2>
              <p>{t.m_what_lead}</p>
            </div>}
            steps={[{ t: t.m_s1_t, d: t.m_s1_d }, { t: t.m_s2_t, d: t.m_s2_d }, { t: t.m_s3_t, d: t.m_s3_d }, { t: t.m_s4_t, d: t.m_s4_d }]}
          />
          <div className="wrap">
            <div className="two">
              <div className="panel">
                <h3>{t.m_how_send_t} <small>{t.m_how_send_where}</small></h3>
                <ol className="steps">
                  <li><div><b>{t.m_s1_t}</b><span>{t.m_s1_d}</span></div></li>
                  <li><div><b>{t.m_s2_t}</b><span>{t.m_s2_d}</span></div></li>
                  <li><div><b>{t.m_s3_t}</b><span>{t.m_s3_d}</span></div></li>
                  <li><div><b>{t.m_s4_t}</b><span>{t.m_s4_d}</span></div></li>
                </ol>
                <div className="panel-cta"><Link className="btn btn-main" href={user ? "/app/encargos/nuevo" : start}>{t.cine.cta_send}</Link></div>
              </div>
              <div className="panel">
                <h3>{t.m_how_travel_t} <small>{t.m_how_travel_where}</small></h3>
                <ol className="steps">
                  <li><div><b>{t.m_t1_t}</b><span>{t.m_t1_d}</span></div></li>
                  <li><div><b>{t.m_t2_t}</b><span>{t.m_t2_d}</span></div></li>
                  <li><div><b>{t.m_t3_t}</b><span>{t.m_t3_d}</span></div></li>
                  <li><div><b>{t.m_t4_t}</b><span>{t.m_t4_d}</span></div></li>
                </ol>
                <div className="panel-cta"><Link className="btn btn-ghost" href={user ? "/app/viajes/nuevo" : start}>{t.cine.cta_travel}</Link></div>
              </div>
            </div>
            <div className="rules rules-gap">
              <div className="rule ok">
                <span className="pill">{t.ok_pill}</span>
                <ul><li>{t.m_ok_1}</li><li>{t.m_ok_2}</li><li>{t.m_ok_3}</li></ul>
              </div>
              <div className="rule warn">
                <span className="pill">{t.warn_pill}</span>
                <ul><li>{t.m_warn_1}</li><li>{t.m_warn_2}</li><li>{t.m_warn_3}</li></ul>
                <p>{t.m_warn_note}</p>
              </div>
              <div className="rule no">
                <span className="pill">{t.no_pill}</span>
                <ul><li>{t.m_no_1}</li><li>{t.m_no_2}</li><li>{t.m_no_3}</li></ul>
              </div>
            </div>
            <p className="note">{t.m_what_note}</p>
          </div>
        </section>

        <section id="confianza">
          <div className="wrap">
            <div className="sec-head">
              <p className="eyebrow">{t.trust_eyebrow}</p>
              <h2>{t.trust_title}</h2>
              <p>{t.trust_lead}</p>
            </div>
            <div className="trust">
              <div>
                <h3>{t.tr1_t}</h3>
                <p>{t.tr1_d}</p>
              </div>
              <div><h3>{t.tr2_t}</h3><p>{t.tr2_d}</p></div>
              <div><h3>{t.tr3_t}</h3><p>{t.tr3_d}</p></div>
              <div><h3>{t.tr4_t}</h3><p>{t.tr4_d}</p></div>
            </div>
          </div>
        </section>

        <section id="faq">
          <div className="wrap">
            <div className="sec-head">
              <p className="eyebrow">{t.faq_eyebrow}</p>
              <h2>{t.faq_title}</h2>
              <p>{t.faq_lead} <a href="https://instagram.com/lapticon" target="_blank" rel="noopener noreferrer">{t.faq_contact}</a></p>
            </div>
            <div className="faq">
              {t.faq.map((g) => (
                <div className="faq-group" key={g.title}>
                  <h3>{g.title}</h3>
                  {g.items.map((it) => (
                    <details key={it.q}>
                      <summary>{it.q}</summary>
                      <p>{it.a}</p>
                    </details>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="precio" className="price-sec">
          <div className="wrap grid">
            <div>
              <p className="eyebrow">{t.price_eyebrow}</p>
              <div className="price">{t.price_big}</div>
              <h2>{t.price_title}</h2>
              <p className="price-d">{t.price_d}</p>
            </div>
            <div className="receipt">
              <p className="receipt-t">{t.ex_title}</p>
              <dl>
                <div><dt>{t.ex_item}</dt><dd>USD 200</dd></div>
                <div><dt>{t.ex_fee}</dt><dd>USD 30</dd></div>
                <div><dt>{t.ex_lap}</dt><dd>{t.ex_free}</dd></div>
                <div className="total"><dt>{t.ex_total}</dt><dd>USD 230</dd></div>
              </dl>
              <p className="receipt-n">{t.ex_note}</p>
            </div>
          </div>
        </section>

        <section className="band closing" id="registro">
          <div className="wrap closing-grid">
            <div>
              <p className="eyebrow">{t.close_eyebrow}</p>
              <h2 className="closing-t">{t.cine.hero_title}</h2>
              <p>{t.close_lead}</p>
              <div className="closing-cta">
                <Link className="btn btn-main" href={user ? "/app/encargos/nuevo" : start}>{t.cine.cta_send}</Link>
                <Link className="closing-link" href={user ? "/app/viajes/nuevo" : start}>{t.cine.cta_travel_q}</Link>
              </div>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="closing-img" src="/cine/m95.webp" alt="" width={1280} height={720} loading="lazy" />
          </div>
        </section>
      </main>
      <Reveal />
      <NavSpy />
      <SiteFooter t={t} />
    </>
  );
}
