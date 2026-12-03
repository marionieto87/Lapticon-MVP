import { Empty } from "@/components/app/Empty";
import { getDict } from "@/lib/lang";

export default async function AppNotFound() {
  const { t } = await getDict();
  return (
    <div className="page portal">
      <Empty icon="search" title={t.nf_title} text={t.nf_text} href="/app" cta={t.nf_home} />
    </div>
  );
}
