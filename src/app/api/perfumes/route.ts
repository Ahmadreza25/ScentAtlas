import type { NextRequest } from "next/server";
import { ok } from "@backend/http/responses";
import { searchPerfumes, type PerfumeSearchParams } from "@backend/repositories/perfumes";
import type { PerfumeGender, Season } from "@/types/common";

const genders: PerfumeGender[] = ["men", "women", "unisex"];
const seasons: Season[] = ["spring", "summer", "fall", "winter"];
const sorts: NonNullable<PerfumeSearchParams["sort"]>[] = ["catalog", "newest", "oldest", "name"];

/** فهرست صفحه‌بندی‌شده عطرها با فیلتر خانواده، جنسیت، فصل و جست‌وجوی متنی */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;

  const gender = params.get("gender");
  const season = params.get("season");
  const sort = params.get("sort");

  const result = searchPerfumes({
    query: params.get("q") ?? undefined,
    familyId: params.get("family") ?? undefined,
    gender: genders.includes(gender as PerfumeGender) ? (gender as PerfumeGender) : undefined,
    season: seasons.includes(season as Season) ? (season as Season) : undefined,
    sort: sorts.includes(sort as (typeof sorts)[number]) ? (sort as (typeof sorts)[number]) : undefined,
    page: Number(params.get("page") ?? "1") || 1,
    pageSize: Number(params.get("pageSize") ?? "20") || 20,
  });

  return ok(result);
}
