import { Empty } from "@/components/app/Empty";
import { getDict } from "@/lib/lang";

export default async function NotFound() {
  const { t } = await getDict();
  return (
    <main className="container auth">
      <Empty icon="search" title={t.nf_title} text={t.nf_text} href="/" cta={t.nf_home} />
    </main>
  );
}
