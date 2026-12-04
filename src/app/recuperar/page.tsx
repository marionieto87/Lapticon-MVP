import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { getDict } from "@/lib/lang";
import { requestReset } from "../login/actions";

export default async function ResetPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { t, lang } = await getDict();
  const sp = await searchParams;
  return (
    <>
      <SiteHeader t={t} lang={lang} signedIn={false} current="login" />
      <main className="container auth">
        <form action={requestReset} className="card narrow stack">
          <div>
            <h1 style={{ fontSize: "2rem" }}>{t.reset_title}</h1>
            <p className="hint">{t.reset_sub}</p>
          </div>
          {sp.enviado && <p className="success" role="status">{t.reset_sent}</p>}
          <label className="field" htmlFor="email">{t.f_email}
            <input id="email" name="email" type="email" autoComplete="email" required />
          </label>
          <button className="btn btn-main" type="submit">{t.reset_btn}</button>
          <p className="hint"><Link href="/login">{t.back_login}</Link></p>
        </form>
      </main>
    </>
  );
}
