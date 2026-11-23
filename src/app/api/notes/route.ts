import { ok } from "@backend/http/responses";
import { getNotes } from "@backend/repositories/notes";

/** فهرست نت‌های دارای صفحه */
export async function GET() {
  return ok({ items: getNotes() });
}
