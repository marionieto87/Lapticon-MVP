import { getDict } from "@/lib/lang";
import { photoUrl, routeOf, type Request, type Route } from "@/lib/data";
import { requireUser } from "@/lib/supabase/server";
import { createRequest } from "../actions";
import { RequestForm, type Prefill } from "./RequestForm";

/** Typical offer per kilo on Bogotá -> Montreal, from open requests (C5). Null with too little data. */
async function offerPerKg(supabase: Awaited<ReturnType<typeof requireUser>>["supabase"]) {
  const { data } = await supabase.from("requests").select("*").neq("status", "cancelled").order("created_at", { ascending: false }).limit(300);
  const perKg = ((data ?? []) as Request[])
    .filter((r) => routeOf(r) === "BOG-YUL" && Number(r.weight_kg) > 0 && Number(r.offer_cad) > 0)
    .map((r) => Number(r.offer_cad) / Number(r.weight_kg))
    .sort((a, b) => a - b);
  if (perKg.length < 5) return null;
  return Math.round(perKg[Math.floor(perKg.length / 2)]);
}

export default async function NewRequest({ searchParams }: { searchParams: Promise<{ error?: string; ruta?: string; desde?: string }> }) {
  const { t, lang } = await getDict();
  const { supabase, user } = await requireUser();
  const sp = await searchParams;
  const tomorrow = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
  const message = {
    fields: t.err_request, terms: t.err_terms, med: t.err_med, photo: t.err_photo, photo_required: t.photo_required, route: t.err_route,
  }[sp.error ?? ""];

  // G3 "Pedir de nuevo": copy one of my own requests.
  let prefill: Prefill | null = null;
  if (sp.desde) {
    const { data } = await supabase.from("requests").select("*").eq("id", sp.desde).eq("requester_id", user!.id).maybeSingle();
    if (data) {
      const r = data as Request;
      prefill = {
        route: routeOf(r), title: r.title, description: r.description ?? "", category: r.category,
        length_cm: String(Number(r.length_cm)), width_cm: String(Number(r.width_cm)), height_cm: String(Number(r.height_cm)),
        weight_kg: String(Number(r.weight_kg)), item_value: r.item_value === null ? "" : String(Number(r.item_value)),
        item_currency: r.item_currency, pickup_mode: r.pickup_mode, offer_cad: String(Number(r.offer_cad)),
        photo_path: r.photo_path, photo_url: photoUrl(supabase, r.photo_path),
      };
    }
  }
  const route: Route = sp.ruta === "MIA-BOG" || sp.ruta === "BOG-YUL" ? sp.ruta : prefill?.route ?? "BOG-YUL";

  return (
    <div className="page narrow center">
      <div className="page-head"><h1>{t.app_new_request}</h1></div>
      {message && <p className="error">{message}</p>}
      {prefill && <p className="banner">{t.reorder_note.replace("{title}", prefill.title)}</p>}
      <RequestForm
        t={t}
        lang={lang}
        action={createRequest}
        minDate={tomorrow}
        initialRoute={route}
        prefill={prefill}
        perKg={await offerPerKg(supabase)}
        hadError={Boolean(sp.error)}
      />
    </div>
  );
}
