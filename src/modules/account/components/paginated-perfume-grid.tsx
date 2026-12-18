"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toFaDigits } from "@/lib/format";
import { PerfumeCardActions } from "@/modules/perfumes/components/perfume-card-actions";
import type { Perfume } from "@/modules/perfumes/types";

interface PaginatedPerfumeGridProps {
  tab: "liked" | "saved";
  title?: string;
  emptyMessage: string;
  perfumes: Perfume[];
  totalCount: number;
  currentPage: number;
  pageSize?: number;
}

function pageHref(tab: "liked" | "saved", page: number): string {
  const params = new URLSearchParams({ tab });
  if (page > 1) params.set("page", String(page));
  return `/account?${params.toString()}`;
}

/**
 * شبکهٔ عطرهای صفحه‌بندی‌شده در تب‌های لایک‌ها و ذخیره‌ها.
 * صفحه‌بندی با پیوندهای سروررندر انجام می‌شود تا وضعیت نشانی و تاریخچه مرورگر درست بماند.
 */
export function PaginatedPerfumeGrid({
  tab,
  title,
  emptyMessage,
  perfumes,
  totalCount,
  currentPage,
  pageSize = 10,
}: PaginatedPerfumeGridProps) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safeCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const hasPrevious = safeCurrentPage > 1;
  const hasNext = safeCurrentPage < totalPages;

  return (
    <div>
      {title && <h2 className="mb-4 text-xl font-black">{title}</h2>}
      {perfumes.length === 0 ? (
        <div className="bg-muted/50 rounded-2xl p-10 text-center">
          <p className="text-muted-foreground text-sm">{emptyMessage}</p>
          <p className="text-muted-foreground mt-2 text-xs">
            <Link href="/perfumes" className="hover:text-foreground underline">
              عطرها را کاوش کنید
            </Link>
          </p>
        </div>
      ) : (
        <>
          <div className="mb-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {perfumes.map((perfume) => (
              <PerfumeCardActions key={perfume.slug} perfume={perfume} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav className="flex items-center justify-center gap-2" aria-label="صفحه‌بندی">
              {hasPrevious ? (
                <Button asChild variant="outline" size="sm">
                  <Link href={pageHref(tab, safeCurrentPage - 1)} aria-label="صفحهٔ قبلی">
                    <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden />
                  </Link>
                </Button>
              ) : (
                <Button variant="outline" size="sm" disabled aria-label="صفحهٔ قبلی">
                  <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden />
                </Button>
              )}
              <span className="text-sm font-medium" aria-current="page">
                صفحهٔ {toFaDigits(safeCurrentPage)} از {toFaDigits(totalPages)}
              </span>
              {hasNext ? (
                <Button asChild variant="outline" size="sm">
                  <Link href={pageHref(tab, safeCurrentPage + 1)} aria-label="صفحهٔ بعدی">
                    <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
                  </Link>
                </Button>
              ) : (
                <Button variant="outline" size="sm" disabled aria-label="صفحهٔ بعدی">
                  <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
                </Button>
              )}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
