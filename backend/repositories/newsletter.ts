import { getDb } from "../db";
import { normalizeEmail } from "./users";

/** ثبت ایمیل خبرنامه؛ اگر قبلاً ثبت شده باشد `created` برابر false است */
export function subscribeToNewsletter(email: string): { created: boolean } {
  const result = getDb()
    .prepare("INSERT OR IGNORE INTO newsletter_subscribers (email) VALUES (?)")
    .run(normalizeEmail(email));
  return { created: Number(result.changes) > 0 };
}

export function countSubscribers(): number {
  return Number(
    (getDb().prepare("SELECT COUNT(*) AS c FROM newsletter_subscribers").get() as { c: number }).c,
  );
}
