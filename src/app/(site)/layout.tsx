import { SiteShell } from "@/components/layout/site-shell";
import { getFaYear } from "@/lib/fa-year";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const faYear = await getFaYear();
  return <SiteShell faYear={faYear}>{children}</SiteShell>;
}
