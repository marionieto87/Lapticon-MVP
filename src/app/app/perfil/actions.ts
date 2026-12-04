"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/server";

const CITIES = ["Montreal", "Bogotá", "Miami"];

/** K4: edit name, city and WhatsApp. The name also lives in the login metadata (header greeting). */
export async function saveProfile(formData: FormData) {
  const { supabase, user } = await requireUser();
  if (!user) redirect("/login");
  const full_name = String(formData.get("full_name") ?? "").trim().slice(0, 80);
  const cityRaw = String(formData.get("city") ?? "");
  const city = CITIES.includes(cityRaw) ? cityRaw : null;
  const phone = String(formData.get("phone") ?? "").trim().slice(0, 30) || null;
  if (!full_name) redirect("/app/perfil?error=1");

  const [a, b, c] = await Promise.all([
    supabase.from("profiles").update({ full_name, city }).eq("id", user.id),
    supabase.from("profile_contacts").update({ phone }).eq("id", user.id),
    supabase.auth.updateUser({ data: { full_name, city, phone } }),
  ]);
  if (a.error || b.error || c.error) redirect("/app/perfil?error=1");
  revalidatePath("/app", "layout");
  redirect("/app/perfil?ok=perfil");
}
