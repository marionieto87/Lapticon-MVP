import Link from "next/link";
import { redirect } from "next/navigation";
import { AppNav } from "@/components/AppNav";
import { LangToggle } from "@/components/LangToggle";
import { getDict } from "@/lib/lang";
import { requireUser } from "@/lib/supabase/server";
import { signOut } from "../login/actions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { t, lang } = await getDict();
  const { user } = await requireUser();
  if (!user) redirect("/login");
  const name = String(user.user_metadata?.full_name ?? "").split(" ")[0];

  return (
    <>
      <header>
        <div className="wrap bar">
          <Link className="logo" href="/" aria-label="Lapticon">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="Lapticon" width={600} height={477} />
          </Link>
          <span className="hint" style={{ marginLeft: "auto" }}>{t.hello}{name ? `, ${name}` : ""}</span>
          <LangToggle lang={lang} />
          <form action={signOut}><button className="btn btn-ghost btn-sm" type="submit">{t.logout}</button></form>
        </div>
      </header>
      <div className="container">
        <AppNav
          tabs={[
            { href: "/app", label: t.app_explore },
            { href: "/app/mis-encargos", label: t.app_my_requests },
            { href: "/app/viajes", label: t.app_my_trips },
          ]}
          newTrip={{ href: "/app/viajes/nuevo", label: t.app_new_trip }}
          newRequest={{ href: "/app/encargos/nuevo", label: t.app_new_request }}
        />
        {children}
      </div>
    </>
  );
}
