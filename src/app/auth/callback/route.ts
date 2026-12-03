import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Supabase sends the user here from the sign-up and password-reset emails.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    await supabase.auth.exchangeCodeForSession(code);
  }
  // Only our own pages (sign-up lands on /app, a password reset on /nueva-clave).
  const next = request.nextUrl.searchParams.get("next");
  const to = next === "/nueva-clave" ? next : "/app";
  return NextResponse.redirect(new URL(to, request.url));
}
