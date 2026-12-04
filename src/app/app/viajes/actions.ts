"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isRoute, ROUTE_AIRPORTS, today } from "@/lib/data";
import { requireUser } from "@/lib/supabase/server";


export async function createTrip(formData: FormData) {
  const { supabase, user } = await requireUser();
  if (!user) redirect("/login");
  const flight_date = String(formData.get("flight_date") ?? "");
  const space_kg = Number(String(formData.get("space_kg") ?? "").replace(",", "."));
  const rawRoute = formData.get("route");
  const route = isRoute(rawRoute) ? rawRoute : "BOG-YUL";
  if (!(flight_date >= today()) || !(space_kg >= 0.5 && space_kg <= 46)) redirect(`/app/viajes/nuevo?error=1&ruta=${route}`);

  const [origin, destination] = ROUTE_AIRPORTS[route];
  const { data, error } = await supabase
    .from("trips")
    .insert({ traveler_id: user.id, flight_date, space_kg, origin, destination, notes: String(formData.get("notes") ?? "").trim() || null })
    .select("id")
    .single();
  if (error || !data) redirect(`/app/viajes/nuevo?error=1&ruta=${route}`);
  revalidatePath("/app/viajes");
  // A4 / C6: straight to the requests that fit this flight.
  redirect(`/app/explorar?viaje=${data.id}&ok=viaje`);
}

/** E3: delete a trip with no requests on it; the toast can undo it for 8 seconds. */
export async function deleteTrip(formData: FormData) {
  const { supabase, user } = await requireUser();
  const id = String(formData.get("id"));
  const { data: trip } = await supabase.from("trips").select("*").eq("id", id).eq("traveler_id", user!.id).maybeSingle();
  if (!trip) redirect("/app/viajes");
  const { count } = await supabase.from("requests").select("id", { count: "exact", head: true }).eq("trip_id", id);
  if (count) redirect("/app/viajes");
  await supabase.from("trips").delete().eq("id", id);
  revalidatePath("/app/viajes");
  const undo = Buffer.from(JSON.stringify(trip)).toString("base64url");
  redirect(`/app/viajes?ok=viaje_borrado&undo=${undo}`);
}

export async function restoreTrip(formData: FormData) {
  const { supabase, user } = await requireUser();
  try {
    const t = JSON.parse(Buffer.from(String(formData.get("data")), "base64url").toString());
    // RLS only lets people insert trips under their own id.
    await supabase.from("trips").insert({
      id: t.id, traveler_id: user!.id, flight_date: t.flight_date, origin: t.origin,
      destination: t.destination, space_kg: t.space_kg, notes: t.notes, created_at: t.created_at,
    });
  } catch {
    // Bad payload: nothing to restore.
  }
  revalidatePath("/app/viajes");
  redirect("/app/viajes?ok=viaje_recuperado");
}
