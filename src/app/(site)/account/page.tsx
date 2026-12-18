import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getSessionUser } from "@backend/http/session";
import type { SessionUser } from "@/types/auth";
import { listReviewsByAuthor } from "@backend/repositories/reviews";
import { listSubmissionsByAuthor } from "@backend/repositories/submissions";
import {
  listUserLikedPerfumes,
  listUserSavedPerfumes,
  countUserLikedPerfumes,
  countUserSavedPerfumes,
} from "@backend/repositories/likes";
import { getPerfumeBySlug } from "@/modules/perfumes/lib/queries";
import { AccountProfileCard } from "@/modules/account/components/account-profile-card";
import { ProfileForm } from "@/modules/account/components/profile-form";
import { AccountListCard } from "@/modules/account/components/account-list-card";
import { AccountTabs } from "@/modules/account/components/account-tabs";
import { ACCOUNT_TABS, type AccountTab } from "@/modules/account/lib/tabs";
import { PaginatedPerfumeGrid } from "@/modules/account/components/paginated-perfume-grid";

export const metadata: Metadata = {
  title: "حساب کاربری",
  description: "پروفایل، نظرها، لایک‌ها و ذخیره‌های شما در اطلس رایحه.",
  robots: { index: false, follow: false },
};

/** این صفحه داده‌های داینامیک دارد (نشست کاربر) و باید در زمان درخواست رندر شود */
export const instant = false;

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

const PAGE_SIZE = 10;

function parseAccountTab(value: string | undefined): AccountTab {
  return ACCOUNT_TABS.includes(value as AccountTab) ? (value as AccountTab) : "profile";
}

function parsePageNumber(value: string | undefined): number {
  const parsed = Number.parseInt(value ?? "1", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

/** محتوای داینامیک داشبورد با تب‌ها و صفحه‌بندی */
async function AccountDashboardContent({
  user,
  activeTab,
  page,
}: {
  user: SessionUser;
  activeTab: AccountTab;
  page: number;
}) {
  const reviews = listReviewsByAuthor(user.name, 20);
  const submissions = listSubmissionsByAuthor(user.name, 20);

  const likedTotal = countUserLikedPerfumes(user.id);
  const savedTotal = countUserSavedPerfumes(user.id);
  const likedPage = Math.min(page, Math.max(1, Math.ceil(likedTotal / PAGE_SIZE)));
  const savedPage = Math.min(page, Math.max(1, Math.ceil(savedTotal / PAGE_SIZE)));

  const likedSlugs = listUserLikedPerfumes(user.id, PAGE_SIZE, (likedPage - 1) * PAGE_SIZE);
  const savedSlugs = listUserSavedPerfumes(user.id, PAGE_SIZE, (savedPage - 1) * PAGE_SIZE);

  const likedPerfumes = likedSlugs
    .map((slug) => getPerfumeBySlug(slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const savedPerfumes = savedSlugs
    .map((slug) => getPerfumeBySlug(slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const reviewPerfumes = reviews.map((review) => ({
    review,
    perfume: getPerfumeBySlug(review.perfumeSlug),
  }));

  return (
    <>
      <header className="mb-8">
        <p className="text-muted-foreground text-sm">حساب کاربری</p>
        <h1 className="mt-1 text-3xl font-black sm:text-4xl">سلام {user.name} 👋</h1>
        <p className="text-muted-foreground mt-2 text-sm leading-6">
          اینجا پروفایل، نظرها، لایک‌ها و ذخیره‌های شما را مدیریت می‌کنید.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <AccountProfileCard
          user={user}
          reviewCount={reviews.length}
          submissionCount={submissions.length}
          likedCount={likedTotal}
          savedCount={savedTotal}
        />

        <div className="space-y-6">
          <AccountTabs
            activeTab={activeTab}
            counts={{
              reviews: reviews.length,
              submissions: submissions.length,
              liked: likedTotal,
              saved: savedTotal,
            }}
            profile={<ProfileForm initialName={user.name} />}
            reviews={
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
            }
            submissions={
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
            }
            liked={
              <PaginatedPerfumeGrid
                tab="liked"
                emptyMessage="هنوز عطری را لایک نکرده‌ید."
                perfumes={likedPerfumes}
                totalCount={likedTotal}
                currentPage={likedPage}
                pageSize={PAGE_SIZE}
              />
            }
            saved={
              <PaginatedPerfumeGrid
                tab="saved"
                emptyMessage="هنوز عطری ذخیره نکرده‌ید."
                perfumes={savedPerfumes}
                totalCount={savedTotal}
                currentPage={savedPage}
                pageSize={PAGE_SIZE}
              />
            }
          />
        </div>
      </div>
    </>
  );
}

/** صفحه حساب کاربری — پوسته استاتیک + محتوای داینامیک داخل Suspense */
export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; page?: string }>;
}) {
  const { tab, page } = await searchParams;
  const activeTab = parseAccountTab(tab);
  const pageNum = parsePageNumber(page);

  return (
    <div className="w-full px-6 py-10">
      <Suspense fallback={<AccountSkeleton />}>
        <AccountDashboardWrapper activeTab={activeTab} page={pageNum} />
      </Suspense>
    </div>
  );
}

/** Wrapper برای جدا کردن منطق async و Suspense */
async function AccountDashboardWrapper({ activeTab, page }: { activeTab: AccountTab; page: number }) {
  await connection();
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/account");

  return <AccountDashboardContent user={user} activeTab={activeTab} page={page} />;
}
