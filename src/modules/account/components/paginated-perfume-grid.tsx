"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PerfumeCardActions } from "@/modules/perfumes/components/perfume-card-actions";
import type { Perfume } from "@/modules/perfumes/types";

interface PaginatedPerfumeGridProps {
  title: string;
  emptyMessage: string;
  perfumes: Perfume[];
  totalCount: number;
  pageSize?: number;
  basePath: string;
  tabKey: string;
}

export function PaginatedPerfumeGrid({
  title,
  emptyMessage,
  perfumes,
  totalCount,
  pageSize = 10,
  basePath,
  tabKey,
}: PaginatedPerfumeGridProps) {
  const totalPages = Math.ceil(totalCount / pageSize);

  return (
    <div>
      {title && <h2 className="mb-4 text-xl font-black">{title}</h2>}
      {perfumes.length === 0 ? (
        <div className="bg-muted/50 rounded-2xl p-10 text-center">
          <p className="text-muted-foreground text-sm">{emptyMessage}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            <a href="/perfumes" className="underline hover:text-foreground">عطرها را کاوش کنید</a>
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mb-4">
            {perfumes.map((perfume) => (
              <PerfumeCardActions key={perfume.slug} perfume={perfume} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav className="flex items-center justify-center gap-2" aria-label="صفحه‌بندی">
              <Button
                variant="outline"
                size="sm"
                disabled={perfumes.length < pageSize}
                onClick={() => {
                  const url = new URL(window.location.href);
                  const currentPage = parseInt(url.searchParams.get("page") || "1", 10);
                  url.searchParams.set("page", String(currentPage - 1));
                  window.location.href = url.toString();
                }}
              >
                <ChevronLeft className="size-4 rtl:rotate-180" aria-hidden />
              </Button>
              <span className="text-sm font-medium w-10 text-center" aria-current="page">
                {perfumes.length > 0 ? Math.ceil(totalCount / pageSize) : 1} / {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={perfumes.length < pageSize}
                onClick={() => {
                  const url = new URL(window.location.href);
                  const currentPage = parseInt(url.searchParams.get("page") || "1", 10);
                  url.searchParams.set("page", String(currentPage + 1));
                  window.location.href = url.toString();
                }}
              >
                <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
              </Button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}