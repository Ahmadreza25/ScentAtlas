import { NextResponse } from "next/server";
import { getSessionUser } from "@backend/http/session";
import type { MeResponse } from "@/types/auth";

/** کاربر جاری بر اساس کوکی نشست؛ برای منوی هدر */
export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json<MeResponse>({ user });
}
