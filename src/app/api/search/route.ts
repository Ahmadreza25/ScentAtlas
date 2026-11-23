import type { NextRequest } from "next/server";
import { ok } from "@backend/http/responses";
import { getSearchItems } from "@backend/services/search";
import { getSearchGroups } from "@/modules/search/lib/search";

/** جست‌وجوی سراسری؛ ایندکس در سرور ساخته می‌شود و گروه‌بندی به کلاینت برمی‌گردد */
export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q") ?? "";
  const groups = getSearchGroups(getSearchItems(), query);
  return ok({
    query,
    groups,
    total: groups.reduce((sum, group) => sum + group.items.length, 0),
  });
}
