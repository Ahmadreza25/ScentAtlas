import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Star, MessageSquarePlus, Heart, Bookmark } from "lucide-react";
import { toFaDigits } from "@/lib/format";
import type { SessionUser } from "@/types/auth";

interface AccountProfileCardProps {
  user: SessionUser;
  reviewCount: number;
  submissionCount: number;
  likedCount: number;
  savedCount: number;
}

/** کارت پروفایل کاربر: آواتار، مشخصات و آمار فعالیت */
export function AccountProfileCard({ user, reviewCount, submissionCount, likedCount, savedCount }: AccountProfileCardProps) {
  return (
    <Card className="h-fit">
      <CardContent className="flex flex-col items-center gap-4 p-6 text-center">
        <span className="from-brand-from to-brand-to flex size-20 items-center justify-center rounded-full bg-linear-to-br text-2xl font-black text-white">
          {user.name.charAt(0)}
        </span>
        <div className="space-y-1">
          <p className="text-lg font-bold">{user.name}</p>
          <p dir="ltr" className="text-muted-foreground text-sm">
            {user.email}
          </p>
          {user.role === "admin" ? <Badge variant="secondary">مدیر</Badge> : null}
        </div>
        <div className="grid w-full grid-cols-4 gap-2">
          <div className="bg-muted/50 flex flex-col items-center gap-0.5 rounded-xl p-3">
            <Star className="text-gold size-4" aria-hidden />
            <span className="text-lg font-black">{toFaDigits(reviewCount)}</span>
            <span className="text-muted-foreground text-xs">نظر ثبت‌شده</span>
          </div>
          <div className="bg-muted/50 flex flex-col items-center gap-0.5 rounded-xl p-3">
            <MessageSquarePlus className="text-gold size-4" aria-hidden />
            <span className="text-lg font-black">{toFaDigits(submissionCount)}</span>
            <span className="text-muted-foreground text-xs">معرفی عطر</span>
          </div>
          <div className="bg-muted/50 flex flex-col items-center gap-0.5 rounded-xl p-3">
            <Heart className="text-gold size-4" aria-hidden />
            <span className="text-lg font-black">{toFaDigits(likedCount)}</span>
            <span className="text-muted-foreground text-xs">لایک</span>
          </div>
          <div className="bg-muted/50 flex flex-col items-center gap-0.5 rounded-xl p-3">
            <Bookmark className="text-gold size-4" aria-hidden />
            <span className="text-lg font-black">{toFaDigits(savedCount)}</span>
            <span className="text-muted-foreground text-xs">ذخیره</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
