import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { BookOpen, Layers, Mail, MessageSquare, Sparkles, Star, UserRound, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getSessionUser } from "@backend/http/session";
import { isEmailAdmin } from "@backend/services/auth";
import { getAllPerfumes } from "@backend/repositories/perfumes";
import { getAdminOverview } from "@backend/repositories/stats";
import type { SubmissionStatus } from "@backend/repositories/submissions";
import { formatDateTime, toFaDigits } from "@/lib/format";
import { FeaturedToggle } from "./featured-toggle";
import { SubmissionActions } from "./submission-actions";

const statusLabels: Record<SubmissionStatus, string> = {
  pending: "در انتظار بررسی",
  approved: "تأییدشده",
  rejected: "ردشده",
};

const statusVariants: Record<SubmissionStatus, "outline" | "secondary" | "destructive"> = {
  pending: "outline",
  approved: "secondary",
  rejected: "destructive",
};

/** محتوای پنل مدیریت — خواندن نشست و داده‌ها پشت Suspense در page انجام می‌شود */
export async function AdminDashboard() {
  // پنل به کوکی و زمان جاری (نشست‌های فعال) نیاز دارد؛ باید در زمان درخواست رندر شود
  await connection();

  const user = await getSessionUser();
  if (!user) redirect("/login?next=/admin");
  // دسترسی ادمین از ADMIN_EMAILS محاسبه می‌شود؛ نقش ذخیره‌شده منبع حقیقت نیست
  if (!isEmailAdmin(user.email)) redirect("/");

  const overview = getAdminOverview();
  const perfumes = getAllPerfumes();
  const { stats } = overview;

  const cards = [
    { label: "عطرها", value: stats.perfumes, icon: Sparkles },
    { label: "نت‌ها", value: stats.notes, icon: BookOpen },
    { label: "خانواده‌ها", value: stats.families, icon: Layers },
    { label: "کاربران", value: stats.users, icon: Users },
    { label: "نشست‌های فعال", value: stats.activeSessions, icon: UserRound },
    { label: "نظرها", value: stats.reviews, icon: Star },
    { label: "معرفی در انتظار", value: stats.pendingSubmissions, icon: MessageSquare },
    { label: "مشترکان خبرنامه", value: stats.subscribers, icon: Mail },
  ];

  return (
    <div className="space-y-10">
      <header>
        <Badge variant="secondary">مدیریت</Badge>
        <h1 className="mt-3 text-3xl font-black">پنل مدیریت</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-6">
          {user.name}، اینجا وضعیت کاتالوگ، کاربران، نظرها و معرفی‌های دریافتی را می‌بینید.
        </p>
      </header>

      <section aria-label="آمار کلی">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => (
            <Card key={card.label}>
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="text-muted-foreground text-xs">{card.label}</p>
                  <p className="mt-1 text-2xl font-black tabular-nums">{toFaDigits(card.value)}</p>
                </div>
                <card.icon className="text-muted-foreground size-5" aria-hidden />
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">معرفی‌های اخیر</CardTitle>
          </CardHeader>
          <CardContent>
            {overview.submissions.length === 0 ? (
              <p className="text-muted-foreground text-sm">هنوز معرفی‌ای ثبت نشده است.</p>
            ) : (
              <ul className="divide-y">
                {overview.submissions.map((submission) => (
                  <li key={submission.id} className="space-y-2 py-3 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium">
                        {submission.name} — {submission.brand}
                      </p>
                      <Badge variant={statusVariants[submission.status]}>
                        {statusLabels[submission.status]}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground line-clamp-2 text-xs leading-5">
                      {submission.description}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-muted-foreground text-xs">
                        {submission.authorName ?? "ناشناس"} · {formatDateTime(submission.createdAt)}
                      </span>
                      <SubmissionActions id={submission.id} status={submission.status} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">نظرهای اخیر</CardTitle>
          </CardHeader>
          <CardContent>
            {overview.reviews.length === 0 ? (
              <p className="text-muted-foreground text-sm">هنوز نظری ثبت نشده است.</p>
            ) : (
              <ul className="divide-y">
                {overview.reviews.map((review) => (
                  <li key={review.id} className="space-y-1.5 py-3 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium">{review.authorName}</p>
                      <Badge variant="outline" className="gap-1">
                        <Star className="size-3 fill-current" aria-hidden />
                        {toFaDigits(review.rating)} از ۵
                      </Badge>
                    </div>
                    <p className="text-muted-foreground line-clamp-2 text-xs leading-5">{review.comment}</p>
                    <p className="text-muted-foreground text-xs">
                      <Link href={`/perfumes/${review.perfumeSlug}`} className="hover:underline">
                        {review.perfumeName}
                      </Link>{" "}
                      · {formatDateTime(review.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">کاربران اخیر</CardTitle>
          </CardHeader>
          <CardContent>
            {overview.users.length === 0 ? (
              <p className="text-muted-foreground text-sm">هنوز کاربری ثبت‌نام نکرده است.</p>
            ) : (
              <ul className="divide-y">
                {overview.users.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{item.name}</p>
                      <p dir="ltr" className="text-muted-foreground truncate text-start text-xs">
                        {item.email}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {item.role === "admin" ? <Badge variant="secondary">مدیر</Badge> : null}
                      <span className="text-muted-foreground text-xs">{formatDateTime(item.createdAt)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">بازخوردهای اخیر</CardTitle>
          </CardHeader>
          <CardContent>
            {overview.feedback.length === 0 ? (
              <p className="text-muted-foreground text-sm">هنوز بازخوردی ثبت نشده است.</p>
            ) : (
              <ul className="divide-y">
                {overview.feedback.map((item) => (
                  <li key={item.id} className="space-y-1 py-3 first:pt-0 last:pb-0">
                    <p className="text-sm font-medium">
                      {item.name}
                      {item.rating ? ` · ${toFaDigits(item.rating)} از ۵` : ""}
                    </p>
                    <p className="text-muted-foreground text-xs leading-5">{item.comment}</p>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </section>

      <section>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">مدیریت عطرها</CardTitle>
            <p className="text-muted-foreground text-xs">
              عطرهای شاخص در صفحه اصلی و بخش «شاخص» سایت نمایش داده می‌شوند.
            </p>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full min-w-160 text-sm">
                <thead>
                  <tr className="text-muted-foreground border-b text-start text-xs">
                    <th className="py-2 text-start font-medium">عطر</th>
                    <th className="py-2 text-start font-medium">برند</th>
                    <th className="py-2 text-start font-medium">سال</th>
                    <th className="py-2 text-start font-medium">وضعیت</th>
                  </tr>
                </thead>
                <tbody>
                  {perfumes.map((perfume) => (
                    <tr key={perfume.slug} className="border-b last:border-0">
                      <td className="py-2.5 pe-3">
                        <Link href={`/perfumes/${perfume.slug}`} className="font-medium hover:underline">
                          {perfume.name}
                        </Link>
                      </td>
                      <td className="text-muted-foreground py-2.5 pe-3">{perfume.brand}</td>
                      <td className="text-muted-foreground py-2.5 pe-3 tabular-nums">
                        {toFaDigits(perfume.year)}
                      </td>
                      <td className="py-2.5">
                        <FeaturedToggle slug={perfume.slug} featured={Boolean(perfume.featured)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
