import Link from "next/link";
import { Icon, type IconName } from "./Icon";

export function Empty({ icon, title, text, href, cta }: { icon: IconName; title: string; text: string; href: string; cta: string }) {
  return (
    <div className="empty-state">
      <span className="empty-ico"><Icon name={icon} /></span>
      <h2>{title}</h2>
      <p>{text}</p>
      <Link className="btn btn-main" href={href}>{cta}</Link>
    </div>
  );
}
