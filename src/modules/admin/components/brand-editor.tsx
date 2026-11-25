"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ExternalLink, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { toFaDigits } from "@/lib/format";
import { ApiError, apiRequest } from "@/lib/api-client";
import type { BrandRow } from "@backend/repositories/taxonomy";

function BrandRowItem({ brand }: { brand: BrandRow }) {
  const router = useRouter();
  const [name, setName] = useState(brand.name);
  const [englishName, setEnglishName] = useState(brand.englishName);
  const [pending, setPending] = useState<"save" | "delete" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setPending("save");
    setError(null);
    try {
      await apiRequest("/api/admin/taxonomy", { method: "PATCH", body: { id: brand.id, name, englishName } });
      router.refresh();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "ذخیره برند انجام نشد");
    } finally {
      setPending(null);
    }
  };

  const remove = async () => {
    if (!window.confirm(`برند «${brand.name}» حذف شود؟`)) return;
    setPending("delete");
    setError(null);
    try {
      await apiRequest(`/api/admin/taxonomy?id=${brand.id}`, { method: "DELETE" });
      router.refresh();
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : "حذف برند انجام نشد");
    } finally {
      setPending(null);
    }
  };

  const dirty = name !== brand.name || englishName !== brand.englishName;

  return (
    <li className="grid gap-2 py-3 first:pt-0 last:pb-0 sm:grid-cols-[1fr_1fr_auto] sm:items-center">
      <Input aria-label={`نام برند ${brand.name}`} value={name} onChange={(event) => setName(event.target.value)} />
      <Input
        aria-label={`نام انگلیسی برند ${brand.name}`}
        dir="ltr"
        className="text-start"
        value={englishName}
        onChange={(event) => setEnglishName(event.target.value)}
      />
      <div className="flex items-center gap-1.5">
        <span className="text-muted-foreground text-xs tabular-nums">{toFaDigits(brand.perfumes)} عطر</span>
        <Button size="icon-xs" variant="ghost" asChild>
          <Link href={`/brands/${brand.slug}`} target="_blank" aria-label={`صفحه برند ${brand.name}`}>
            <ExternalLink aria-hidden />
          </Link>
        </Button>
        {dirty ? (
          <Button type="button" size="xs" disabled={pending !== null} onClick={() => void save()}>
            <Save aria-hidden />
            ذخیره
          </Button>
        ) : null}
        <Button
          type="button"
          size="icon-xs"
          variant="destructive"
          aria-label={`حذف برند ${brand.name}`}
          disabled={pending !== null || brand.perfumes > 0}
          onClick={() => void remove()}
        >
          <Trash2 aria-hidden />
        </Button>
      </div>
      {error ? (
        <p role="alert" className="text-destructive text-xs sm:col-span-3">
          {error}
        </p>
      ) : null}
    </li>
  );
}

/** ویرایش نام برندها و حذف برندهای بدون عطر */
export function BrandEditor({ brands }: { brands: BrandRow[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">برندها ({brands.length})</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="divide-y">
          {brands.map((brand) => (
            <BrandRowItem key={brand.id} brand={brand} />
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
