import Link from "next/link";
import { AuthAside } from "@/components/AuthAside";
import { SiteHeader } from "@/components/SiteHeader";
import { PasswordField } from "@/components/PasswordField";
import { getDict } from "@/lib/lang";
import { signIn } from "./actions";

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { t, lang } = await getDict();
  const sp = await searchParams;
  return (
    <>
      <SiteHeader t={t} lang={lang} signedIn={false} current="login" />
      <main className="container auth">
        <div className="auth-split">
          <AuthAside t={t} />
        <form action={signIn} className="card narrow stack">
          <div>
            <h1 style={{ fontSize: "2rem" }}>{t.login_title}</h1>
            <p className="hint">{t.login_sub}</p>
          </div>
          {sp.check && <p className="success">{t.check_email}</p>}
          {sp.clave && <p className="success">{t.ok_password}</p>}
          {sp.confirmed && <p className="success">{t.email_confirmed}</p>}
          {sp.error && <p className="error">{t.err_login}</p>}
          <input type="hidden" name="next" value={sp.next ?? ""} />
          <label className="field" htmlFor="email">{t.f_email}
            <input id="email" name="email" type="email" autoComplete="email" required />
          </label>
          <PasswordField id="password" name="password" autoComplete="current-password" label={t.f_password} show={t.pw_show} hide={t.pw_hide} />
          <Link className="hint forgot" href="/recuperar">{t.forgot}</Link>
          <button className="btn btn-main" type="submit">{t.login_btn}</button>
          <p className="hint">{t.no_account} <Link href="/registro">{t.nav_signup}</Link></p>
        </form>
        </div>
      </main>
    </>
  );
}
