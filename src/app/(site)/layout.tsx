import { SiteShell } from "@/components/layout/site-shell";
import { getFaYear } from "@/lib/fa-year";
import { getSearchItems } from "@/modules/search/lib/search-index";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const faYear = await getFaYear();
  const searchItems = getSearchItems();
  return (
    <SiteShell faYear={faYear} searchItems={searchItems}>
      {children}
    </SiteShell>
  );
}
