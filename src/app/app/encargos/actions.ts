"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { routeCategories } from "@/lib/i18n";
import { MIA_FEE, isRoute, missingColumn, today } from "@/lib/data";
import { requireUser } from "@/lib/supabase/server";

const num = (v: FormDataEntryValue | null) => Number(String(v ?? "").replace(",", "."));

export async function createRequest(formData: FormData) {
  const { supabase, user } = await requireUser();
  if (!user) redirect("/login");

  const rawRoute = formData.get("route");
  const route = isRoute(rawRoute) ? rawRoute : "BOG-YUL";
  const mia = route === "MIA-BOG";
  const back = (error: string) => redirect(`/app/encargos/nuevo?error=${error}${route === "BOG-YUL" ? "" : `&ruta=${route}`}`);
  const category = String(formData.get("category"));
  const itemValue = formData.get("item_value") ? num(formData.get("item_value")) : null;
  const fields = {
    title: String(formData.get("title") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim() || null,
    category,
    length_cm: num(formData.get("length_cm")),
    width_cm: num(formData.get("width_cm")),
    height_cm: num(formData.get("height_cm")),
    weight_kg: num(formData.get("weight_kg")),
    item_value: itemValue,
    item_currency: mia ? "USD" : formData.get("item_currency") === "CAD" ? "CAD" : "COP",
    // Miami -> Bogotá: the traveler buys it in Miami and gets the value plus 15 %.
    pickup_mode: mia ? "traveler_buys"
      : ["requester_delivers", "traveler_buys", "either"].includes(String(formData.get("pickup_mode")))
        ? String(formData.get("pickup_mode"))
        : "requester_delivers",
    needed_by: String(formData.get("needed_by") ?? ""),
    offer_cad: mia ? Math.round((itemValue ?? 0) * MIA_FEE * 100) / 100 : num(formData.get("offer_cad")),
  };

  const valid =
    fields.title &&
    (routeCategories[route] as readonly string[]).includes(category) &&
    (!mia || (itemValue ?? 0) > 0) &&
    [fields.length_cm, fields.width_cm, fields.height_cm].every((n) => n > 0) &&
    fields.weight_kg > 0 && fields.weight_kg <= 23 &&
    fields.offer_cad >= 0 &&
    fields.needed_by > today();
  if (!valid) back("fields");
  if (formData.get("terms") !== "on") back("terms");
  const isMedicine = category === "medicine";
  if (isMedicine && formData.get("medicine_rules") !== "on") back("med");

  let photo_path: string | null = null;
  const photo = formData.get("photo");
  if (photo instanceof File && photo.size > 0) {
    const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[photo.type];
    if (!ext || photo.size > 5 * 1024 * 1024) back("photo");
    photo_path = `${user.id}/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("photos").upload(photo_path, photo, { contentType: photo.type });
    if (error) back("photo");
  } else {
    // G3: "Pedir de nuevo" can reuse the photo of one of my own requests.
    const prev = String(formData.get("photo_prev") ?? "");
    if (prev.startsWith(`${user.id}/`) && !prev.includes("..")) photo_path = prev;
  }
  // C2: at least one photo.
  if (!photo_path) back("photo_required");

  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("requests")
    .insert({
      ...fields,
      requester_id: user.id,
      photo_path,
      terms_accepted_at: now,
      medicine_rules_accepted_at: isMedicine ? now : null,
      // Bogotá -> Montreal uses the column defaults, so it works before the routes migration.
      ...(route === "BOG-YUL" ? {} : { route, offer_currency: mia ? "USD" : "CAD" }),
    })
    .select("id")
    .single();
  if (route !== "BOG-YUL" && missingColumn(error)) back("route");
  if (error || !data) back("fields");

  revalidatePath("/app");
  redirect(`/app/encargos/${data!.id}?ok=encargo`);
}

export async function advance(formData: FormData) {
  const { supabase } = await requireUser();
  const id = String(formData.get("id"));
  const next = String(formData.get("next"));
  const trip = String(formData.get("trip") ?? "") || null;
  const buysRaw = formData.get("buys");

  if (next === "accepted") {
    const { data: req } = await supabase.from("requests").select("category").eq("id", id).single();
    const medOk = req?.category !== "medicine" || formData.get("accept_med") === "on";
    if (formData.get("accept_check") !== "on" || !medOk || !trip) redirect(`/app/encargos/${id}?error=accept`);
  }

  const { data: moved, error } = await supabase.rpc("advance_request", {
    req: id,
    next_status: next,
    trip,
    buys: buysRaw === null ? null : buysRaw === "yes",
  });
  revalidatePath(`/app/encargos/${id}`);
  if (error) redirect(`/app/encargos/${id}?error=action`);
  // A6 / G6: a short message for what just happened.
  if (next === "delivered") {
    const traveler = (moved as { traveler_id?: string } | null)?.traveler_id;
    const { data: p } = traveler ? await supabase.from("profiles").select("full_name").eq("id", traveler).maybeSingle() : { data: null };
    const name = String(p?.full_name ?? "").split(" ")[0];
    redirect(`/app/encargos/${id}?ok=recibido${name ? `&n=${encodeURIComponent(name)}` : ""}#calificar`);
  }
  const ok = { accepted: "aceptado", cancelled: "cancelado", open: "soltado" }[next] ?? "paso";
  redirect(next === "open" ? `/app/explorar?ok=${ok}` : `/app/encargos/${id}?ok=${ok}`);
}

export async function rate(formData: FormData) {
  const { supabase, user } = await requireUser();
  const id = String(formData.get("id"));
  const stars = Number(formData.get("stars"));
  if (!user || !(stars >= 1 && stars <= 5)) redirect(`/app/encargos/${id}?error=action`);
  const { error } = await supabase.from("ratings").insert({
    request_id: id,
    rater_id: user.id,
    ratee_id: String(formData.get("ratee")),
    stars,
    comment: String(formData.get("comment") ?? "").trim() || null,
  });
  revalidatePath(`/app/encargos/${id}`);
  redirect(`/app/encargos/${id}${error ? "?error=action" : "?ok=calificado"}`);
}

/** G2: the requester moves the deadline of an open request (RLS allows it). */
export async function changeDate(formData: FormData) {
  const { supabase, user } = await requireUser();
  const id = String(formData.get("id"));
  const needed_by = String(formData.get("needed_by") ?? "");
  if (!(needed_by > today())) redirect(`/app/encargos/${id}?error=date#fecha`);
  const { error } = await supabase.from("requests").update({ needed_by }).eq("id", id).eq("requester_id", user!.id).eq("status", "open");
  revalidatePath(`/app/encargos/${id}`);
  redirect(`/app/encargos/${id}${error ? "?error=action" : "?ok=fecha"}`);
}
