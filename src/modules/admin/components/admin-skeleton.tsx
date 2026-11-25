/** اسکلت بارگذاری بخش‌های پنل مدیریت */
export function AdminSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-hidden>
      <div className="bg-muted h-8 w-52 rounded-lg" />
      <div className="bg-muted h-24 rounded-2xl" />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="bg-muted h-20 rounded-xl" />
        ))}
      </div>
      <div className="bg-muted h-64 rounded-2xl" />
    </div>
  );
}
