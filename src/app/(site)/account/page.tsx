import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getSessionUser } from "@backend/http/session";
import { listReviewsByAuthor } from "@backend/repositories/reviews";
import { listSubmissionsByAuthor } from "@backend/repositories/submissions";
import { listUserLikedPerfumes, listUserSavedPerfumes } from "@backend/repositories/likes";
import { getPerfumeBySlug } from "@/modules/perfumes/lib/queries";
import { AccountProfileCard } from "@/modules/account/components/account-profile-card";
import { ProfileForm } from "@/modules/account/components/profile-form";
import { AccountListCard } from "@/modules/account/components/account-list-card";
import { PerfumeCardActions } from "@/modules/perfumes/components/perfume-card-actions";

export const metadata: Metadata = {
  title: "حساب کاربری",
  description: "پروفایل، نظرها و معرفی‌های ثبت‌شده شما در اطلس رایحه.",
  robots: { index: false, follow: false },
};

/** اسکلت بارگذاری داشبورد تا پوسته صفحه فوری نمایش داده شود */
function AccountSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-hidden>
      <div className="bg-muted h-9 w-56 rounded-lg" />
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="bg-muted h-72 rounded-2xl" />
        <div className="space-y-6">
          <div className="bg-muted h-48 rounded-2xl" />
          <div className="bg-muted h-40 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

/** داشبورد حساب کاربری — خواندن نشست و داده‌ها در زمان درخواست */
async function AccountDashboard() {
  await connection();
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/account");

  const reviews = listReviewsByAuthor(user.name, 20);
  const submissions = listSubmissionsByAuthor(user.name, 20);
  const likedSlugs = listUserLikedPerfumes(user.id);
  const savedSlugs = listUserSavedPerfumes(user.id);

  const reviewPerfumes = reviews.map((review) => ({
    review,
    perfume: getPerfumeBySlug(review.perfumeSlug),
  }));

  const likedPerfumes = likedSlugs.map((slug) => getPerfumeBySlug(slug)).filter((p): p is NonNullable<ReturnType<typeof getPerfumeBySlug>> => Boolean(p));
  const savedPerfumes = savedSlugs.map((slug) => getPerfumeBySlug(slug)).filter((p): p is NonNullable<ReturnType<typeof getPerfumeBySlug>> => Boolean(p));

  return (
    <>
      <header className="mb-8">
        <p className="text-muted-foreground text-sm">حساب کاربری</p>
        <h1 className="mt-1 text-3xl font-black sm:text-4xl">سلام {user.name} 👋</h1>
        <p className="text-muted-foreground mt-2 text-sm leading-6">
          اینجا پروفایل، نظرها و معرفی‌های ثبت‌شده شما را مدیریت می‌کنید.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <AccountProfileCard user={user} reviewCount={reviews.length} submissionCount={submissions.length} />

        <div className="space-y-6">
          <ProfileForm initialName={user.name} />

          <AccountListCard
            title="نظرهای شما"
            emptyMessage="تا امروز نظری برای عطرها ثبت نکرده‌ید."
            items={reviewPerfumes.map(({ review, perfume }) => ({
              key: `review-${review.id}`,
              title: perfume ? perfume.name : "عطر حذف‌شده",
              meta: `${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}`,
              description: review.comment,
            }))}
          />

          <AccountListCard
            title="معرفی‌های شما"
            emptyMessage="تا امروز عطری برای معرفی ثبت نکرده‌اید."
            items={submissions.map((submission) => ({
              key: `submission-${submission.id}`,
              title: `${submission.name} — ${submission.brand}`,
              meta:
                submission.status === "pending"
                  ? "در انتظار بررسی"
                  : submission.status === "approved"
                    ? "تأییدشده"
                    : "ردشده",
              description: submission.experience,
            }))}
          />

          {likedPerfumes.length > 0 && (
            <div>
              <h2 className="mb-4 text-xl font-black">عطرهای لایک‌شده</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {likedPerfumes.map((perfume) => (
                  <PerfumeCardActions key={perfume.slug} perfume={perfume} />
                ))}
              </div>
            </div>
          )}

          {savedPerfumes.length > 0 && (
            <div>
              <h2 className="mb-4 text-xl font-black">عطرهای ذخیره‌شده</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {savedPerfumes.map((perfume) => (
                  <PerfumeCardActions key={perfume.slug} perfume={perfume} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

/** صفحه حساب کاربری — پوسته استاتیک + محتوای داینامیک داخل Suspense */
export default function AccountPage() {
  return (
    <div className="w-full px-6 py-10">
      <Suspense fallback={<AccountSkeleton />}>
        <AccountDashboard />
      </Suspense>
    </div>
  );
}
