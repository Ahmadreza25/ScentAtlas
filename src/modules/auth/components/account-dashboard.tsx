import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { CalendarDays, LayoutDashboard, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getSessionUser } from "@backend/http/session";
import { countUserSessions } from "@backend/repositories/sessions";
import { formatDateTime, toFaDigits } from "@/lib/format";
import { PasswordForm } from "./password-form";
import { ProfileForm } from "./profile-form";
import { SessionsPanel } from "./sessions-panel";

/** داشبورد حساب کاربری — خواندن نشست و شمارش آن باید در زمان درخواست انجام شود */
export async function AccountDashboard() {
  await connection();

  const user = await getSessionUser();
  if (!user) redirect("/login?next=/account");

  const activeSessions = countUserSessions(user.id);
  const initial = user.name.trim().charAt(0) || "؟";

  return (
    <div className="space-y-8">
      <header>
        <Badge variant="secondary">حساب کاربری</Badge>
        <h1 className="mt-3 text-3xl font-black">سلام، {user.name}</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-6">
          مشخصات، رمز عبور و نشست‌های فعال حسابت را از این‌جا مدیریت کن.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-1">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <span
                  aria-hidden
                  className="bg-primary/10 text-primary flex size-14 shrink-0 items-center justify-center rounded-full text-xl font-black"
                >
                  {initial}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-bold">{user.name}</p>
                  <p dir="ltr" className="text-muted-foreground truncate text-start text-xs">
                    {user.email}
                  </p>
                  {user.role === "admin" ? (
                    <Badge variant="secondary" className="mt-2">
                      مدیر
                    </Badge>
                  ) : null}
                </div>
              </div>

              <div className="text-muted-foreground mt-5 space-y-2 border-t pt-4 text-sm">
                <p className="flex items-center gap-2">
                  <CalendarDays aria-hidden className="size-4" />
                  عضو از {formatDateTime(user.createdAt)}
                </p>
                <p className="flex items-center gap-2">
                  <ShieldCheck aria-hidden className="size-4" />
                  {toFaDigits(activeSessions)} نشست فعال
                </p>
              </div>
            </CardContent>
          </Card>

          {user.role === "admin" ? (
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/admin">
                <LayoutDashboard aria-hidden />
                پنل مدیریت
              </Link>
            </Button>
          ) : null}

          <SessionsPanel activeSessions={activeSessions} />
        </div>

        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">مشخصات نمایشی</CardTitle>
              <CardDescription>این نام در نظرها و بخش‌های عمومی سایت نمایش داده می‌شود.</CardDescription>
            </CardHeader>
            <CardContent>
              <ProfileForm defaultName={user.name} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">تغییر رمز عبور</CardTitle>
              <CardDescription>
                پس از تغییر رمز، نشست‌های دیگر بسته می‌شوند و فقط همین دستگاه وارد می‌ماند.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PasswordForm />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
