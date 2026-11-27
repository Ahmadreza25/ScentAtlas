/** نقش کاربر در سایت */
export type UserRole = "user" | "admin";

/** شکل امن کاربر که به کلاینت فرستاده می‌شود (بدون هش رمز) */
export interface SessionUser {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

/** پاسخ `/api/auth/me` */
export interface MeResponse {
  user: SessionUser | null;
  /** نقش ادمین بر اساس ADMIN_EMAILS محاسبه می‌شود (منبع حقیقت متغیر محیطی است) */
  isAdmin: boolean;
}

/** پاسخ ثبت‌نام و ورود */
export interface AuthResponse {
  user: SessionUser;
}

/** شکل استاندارد خطای API */
export interface ApiErrorBody {
  error: string;
  /** خطاهای اعتبارسنجی به تفکیک نام فیلد */
  issues?: Record<string, string>;
}
