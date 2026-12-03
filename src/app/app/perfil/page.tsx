import { LevelBadge, Stars } from "@/components/Badges";
import { formatShort } from "@/lib/i18n";
import { getDict } from "@/lib/lang";
import { statsFor } from "@/lib/data";
import { requireUser } from "@/lib/supabase/server";
import { saveProfile } from "./actions";

type Rating = { id: string; stars: number; comment: string | null; created_at: string; rater_id: string };

/** K4: your details, your level and what people said about you. */
export default async function Profile({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { t, lang } = await getDict();
  const { supabase, user } = await requireUser();
  const me = user!.id;
  const { error } = await searchParams;
  const [{ data: profile }, { data: contact }, { data: ratingRows }, stats] = await Promise.all([
    supabase.from("profiles").select("full_name, city").eq("id", me).maybeSingle(),
    supabase.from("profile_contacts").select("phone").eq("id", me).maybeSingle(),
    supabase.from("ratings").select("id, stars, comment, created_at, rater_id").eq("ratee_id", me).order("created_at", { ascending: false }).limit(30),
    statsFor(supabase, [me]),
  ]);
  const ratings = (ratingRows ?? []) as Rating[];
  const raters = await statsFor(supabase, ratings.map((r) => r.rater_id));
  const mine = stats.get(me);
  const city = (profile?.city as string | null) ?? "";

  return (
    <div className="page narrow-list profile">
      <div className="list-head">
        <h1>{t.nav_profile}</h1>
      </div>
      <div className="profile-grid">
        <section className="card stack" aria-labelledby="lvl-title">
          <h2 id="lvl-title" className="group-title">{t.profile_level}</h2>
          <div className="person">
            <b>{String(profile?.full_name ?? "").split(" ")[0]}</b>
            <LevelBadge stats={mine} t={t} />
            <Stars stats={mine} t={t} />
          </div>
          {mine && (
            <span className="hint">
              {mine.requests_delivered} {mine.requests_delivered === 1 ? t.requests_done_one : t.requests_done} · {mine.trips_delivered} {mine.trips_delivered === 1 ? t.trips_done_one : t.trips_done}
            </span>
          )}
          <p className="hint">{t.profile_level_hint}</p>
        </section>

        <form action={saveProfile} className="card stack" aria-labelledby="data-title">
          <h2 id="data-title" className="group-title">{t.profile_data}</h2>
          {error && <p className="error">{t.err_profile}</p>}
          <label className="field" htmlFor="full_name">{t.f_name}
            <input id="full_name" name="full_name" autoComplete="name" required maxLength={80} defaultValue={profile?.full_name ?? ""} />
          </label>
          <div className="grid-2">
            <label className="field" htmlFor="city">{t.f_city}
              <select id="city" name="city" defaultValue={city}>
                {!city && <option value="">—</option>}
                <option value="Montreal">Montreal</option>
                <option value="Bogotá">Bogotá</option>
                <option value="Miami">Miami</option>
              </select>
            </label>
            <label className="field" htmlFor="phone">{t.f_phone}
              <input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={30} defaultValue={contact?.phone ?? ""} />
            </label>
          </div>
          <small className="hint">{t.f_phone_hint}</small>
          <button className="btn btn-main" type="submit">{t.profile_save}</button>
        </form>
      </div>

      <section className="stack-sm" aria-labelledby="rat-title">
        <h2 id="rat-title" className="group-title">{t.profile_ratings}</h2>
        {ratings.length === 0 ? (
          <p className="hint empty-line">{t.profile_no_ratings}</p>
        ) : (
          <ul className="rating-list">
            {ratings.map((r) => (
              <li key={r.id} className="card">
                <span className="stars" aria-label={`${r.stars} / 5`}>{"★".repeat(r.stars)}<span className="stars-off">{"★".repeat(5 - r.stars)}</span></span>
                {r.comment && <p>{r.comment}</p>}
                <small className="hint">{raters.get(r.rater_id)?.full_name.split(" ")[0] ?? ""} · {formatShort(r.created_at, lang)}</small>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
