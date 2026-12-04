import type { Dict } from "@/lib/i18n";

// The image and promise beside the sign-in and sign-up forms on wide screens.
export function AuthAside({ t }: { t: Dict }) {
  return (
    <aside className="auth-aside" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/cine/m95.webp" alt="" width={1280} height={720} />
      <h2>{t.cine.hero_title}</h2>
      <ul>
        <li>{t.tr1_t}</li>
        <li>{t.tr2_t}</li>
        <li>{t.tr3_t}</li>
      </ul>
    </aside>
  );
}
