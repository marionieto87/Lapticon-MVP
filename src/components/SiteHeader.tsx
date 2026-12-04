import Link from "next/link";
import { LangToggle } from "./LangToggle";
import type { Dict, Lang } from "@/lib/i18n";

/** I3: on /login the button offers to sign up, on /registro to log in. */
export function SiteHeader({ t, lang, signedIn, landing = false, current }: { t: Dict; lang: Lang; signedIn: boolean; landing?: boolean; current?: "login" | "signup" }) {
  return (
    <header>
      <div className="wrap bar">
        <Link className="logo" href="/" aria-label="Lapticon">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Lapticon" width={600} height={477} />
        </Link>
        {landing ? (
          <nav aria-label={t.nav_how}>
            <a href="#como">{t.nav_how}</a>
            <a href="#que">{t.nav_what}</a>
            <a href="#montreal">{t.nav_montreal}</a>
            <a href="#confianza">{t.nav_trust}</a>
            <a href="#faq">{t.nav_faq}</a>
          </nav>
        ) : (
          <span style={{ marginLeft: "auto" }} />
        )}
        <LangToggle lang={lang} />
        {signedIn ? (
          <Link className="btn btn-main btn-sm" href="/app">{t.nav_app}</Link>
        ) : current === "signup" ? (
          <Link className="btn btn-main btn-sm" href="/login">{t.nav_login}</Link>
        ) : current === "login" ? (
          <Link className="btn btn-main btn-sm" href="/registro">{t.nav_signup}</Link>
        ) : (
          <>
            <Link className="btn btn-ghost btn-sm hide-sm" href="/login">{t.nav_login}</Link>
            <Link className="login-sm" href="/login">{t.nav_login_short}</Link>
            <Link className="btn btn-main btn-sm" href="/registro">{t.nav_signup}</Link>
          </>
        )}
      </div>
    </header>
  );
}

export function SiteFooter({ t }: { t: Dict }) {
  return (
    <footer>
      <div className="wrap">
        <div className="foot-grid">
          <div className="foot-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="Lapticon" width={600} height={477} />
            <p>{t.foot_tag}</p>
          </div>
          <div>
            <h4>{t.foot_explore}</h4>
            <a href="/#como">{t.nav_how}</a>
            <a href="/#que">{t.nav_what}</a>
            <a href="/#montreal">{t.nav_montreal}</a>
            <a href="/#faq">{t.nav_faq}</a>
          </div>
          <div>
            <h4>{t.foot_account}</h4>
            <Link href="/login">{t.nav_login}</Link>
            <Link href="/registro">{t.nav_signup}</Link>
          </div>
          <div>
            <h4>{t.foot_follow}</h4>
            <a href="https://instagram.com/lapticon" target="_blank" rel="noopener noreferrer">Instagram @lapticon</a>
          </div>
        </div>
        <div className="foot-legal">
          <p>{t.foot_route} · {t.foot_rights}</p>
          <p>{t.foot_legal}</p>
        </div>
      </div>
    </footer>
  );
}
