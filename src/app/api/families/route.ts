import { ok } from "@backend/http/responses";
import { getFamilies } from "@backend/repositories/families";

/** خانواده‌های رایحه از دیتابیس */
export async function GET() {
  return ok({ items: getFamilies() });
}
