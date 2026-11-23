import { countFeedback, listRecentFeedback, type Feedback } from "./feedback";
import { getSiteStats } from "./perfumes";
import { countReviews, listRecentReviews, type Review } from "./reviews";
import { countSessions } from "./sessions";
import { countSubmissions, listRecentSubmissions, type Submission } from "./submissions";
import { countSubscribers } from "./newsletter";
import { countUsers, listUsers } from "./users";
import type { SessionUser } from "@/types/auth";

export interface AdminStats {
  perfumes: number;
  families: number;
  notes: number;
  users: number;
  activeSessions: number;
  reviews: number;
  pendingSubmissions: number;
  subscribers: number;
  feedback: number;
}

export interface AdminOverview {
  stats: AdminStats;
  users: SessionUser[];
  reviews: (Review & { perfumeName: string })[];
  submissions: Submission[];
  feedback: Feedback[];
}

/** داده‌های داشبورد مدیریت در یک فراخوانی */
export function getAdminOverview(): AdminOverview {
  const site = getSiteStats();
  return {
    stats: {
      ...site,
      users: countUsers(),
      activeSessions: countSessions(),
      reviews: countReviews(),
      pendingSubmissions: countSubmissions("pending"),
      subscribers: countSubscribers(),
      feedback: countFeedback(),
    },
    users: listUsers(8),
    reviews: listRecentReviews(8),
    submissions: listRecentSubmissions(8),
    feedback: listRecentFeedback(5),
  };
}
