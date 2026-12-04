import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { PasswordField } from "@/components/PasswordField";
import { getDict } from "@/lib/lang";
import { createClient } from "@/lib/supabase/server";
import { setNewPassword } from "../login/actions";

/** K1: opened from the reset email, already signed in by /auth/callback. */
export default async function NewPasswordPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { t, lang } = await getDict();
  const sp = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/recuperar");
  return (
    <>
      <SiteHeader t={t} lang={lang} signedIn={false} current="login" />
      <main className="container auth">
        <form action={setNewPassword} className="card narrow stack">
          <h1 style={{ fontSize: "2rem" }}>{t.newpw_title}</h1>
          {sp.error && <p className="error">{t.err_newpw}</p>}
          <PasswordField id="password" name="password" autoComplete="new-password" minLength={8} label={t.f_password} hint={t.f_password_hint} show={t.pw_show} hide={t.pw_hide} />
          <button className="btn btn-main" type="submit">{t.newpw_btn}</button>
        </form>
      </main>
    </>
  );
}
