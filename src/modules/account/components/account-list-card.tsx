import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface AccountListItem {
  key: string;
  title: string;
  meta: string;
  description: string;
}

interface AccountListCardProps {
  title: string;
  emptyMessage: string;
  items: AccountListItem[];
}

/** کارت فهرست عمومی برای فعالیت‌های کاربر (نظرها، معرفی‌ها و...) */
export function AccountListCard({ title, emptyMessage, items }: AccountListCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl font-black">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="text-muted-foreground py-6 text-center text-sm">{emptyMessage}</p>
        ) : (
          <ul className="divide-y">
            {items.map((item) => (
              <li key={item.key} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium">{item.title}</p>
                  <span className="text-muted-foreground text-xs">{item.meta}</span>
                </div>
                <p className="text-muted-foreground mt-1.5 line-clamp-3 text-sm leading-6">
                  {item.description}
                </p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
