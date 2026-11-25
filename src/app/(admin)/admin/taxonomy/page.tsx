import type { Metadata } from "next";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { concentrationLabels, genderLabels, seasonLabels, toFaDigits } from "@/lib/format";
import { AdminSkeleton } from "@/modules/admin/components/admin-skeleton";
import { BrandEditor } from "@/modules/admin/components/brand-editor";
import { requireAdminPage } from "@/modules/admin/lib/page-guard";
import { getFamilies } from "@backend/repositories/families";
import { listBrandsWithCounts, listTags } from "@backend/repositories/taxonomy";
import type { Concentration, PerfumeGender, Season } from "@/types/common";

export const metadata: Metadata = {
  title: "دسته‌ها و ویژگی‌ها",
  robots: { index: false, follow: false },
};

export default async function TaxonomyPage() {
  await requireAdminPage("/admin/taxonomy");
  return (
    <Suspense fallback={<AdminSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const brands = listBrandsWithCounts();
  const families = getFamilies();
  const tags = listTags();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-black">مدیریت دسته‌ها و ویژگی‌ها</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          برندها را ویرایش کنید و وضعیت گروه‌های بویایی، فصل، جنسیت و تگ‌ها را ببینید.
        </p>
      </header>

      <BrandEditor brands={brands} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">گروه بویایی (خانواده‌ها)</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-wrap gap-2">
              {families.map((family) => (
                <li key={family.id}>
                  <Badge variant="outline">
                    {family.name} <span dir="ltr" className="text-muted-foreground ms-1 text-[10px]">{family.id}</span>
                  </Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">فصل و جنسیت</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {(Object.keys(seasonLabels) as Season[]).map((season) => (
              <Badge key={season} variant="secondary">
                {seasonLabels[season]}
              </Badge>
            ))}
            {(Object.keys(genderLabels) as PerfumeGender[]).map((gender) => (
              <Badge key={gender} variant="secondary">
                {genderLabels[gender]}
              </Badge>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">غلظت‌ها</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {(Object.keys(concentrationLabels) as Concentration[]).map((value) => (
              <Badge key={value} variant="outline">
                {concentrationLabels[value]}
              </Badge>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">تگ‌ها</CardTitle>
          </CardHeader>
          <CardContent>
            {tags.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                هنوز تگی ثبت نشده است؛ در فرم هر عطر فیلد «تگ‌ها» را پر کنید.
              </p>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <li key={tag.tag}>
                    <Badge variant="secondary">
                      {tag.tag} <span className="ms-1 tabular-nums">{toFaDigits(tag.perfumes)}</span>
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
