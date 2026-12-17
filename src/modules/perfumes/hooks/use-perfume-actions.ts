"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, apiRequest } from "@/lib/api-client";

interface PerfumeActionState {
  liked: boolean;
  saved: boolean;
  likeCount: number;
  saveCount: number;
  loading: boolean;
}

export function usePerfumeActions(slug: string) {
  const router = useRouter();
  const [state, setState] = useState<PerfumeActionState>({
    liked: false,
    saved: false,
    likeCount: 0,
    saveCount: 0,
    loading: false,
  });

  /** مهمان‌ها را برای لایک/ذخیره به صفحهٔ ورود با بازگشت به همان صفحه می‌فرستد */
  const goToLogin = useCallback(() => {
    const next = `${window.location.pathname}${window.location.search}`;
    router.push(`/login?next=${encodeURIComponent(next)}`);
  }, [router]);

  const fetchInitial = useCallback(async () => {
    try {
      const [likeRes, saveRes] = await Promise.all([
        apiRequest<{ liked: boolean; likeCount: number }>(`/api/perfumes/${slug}/like`),
        apiRequest<{ saved: boolean; saveCount: number }>(`/api/perfumes/${slug}/save`),
      ]);
      setState((prev) => ({
        ...prev,
        liked: likeRes.liked,
        likeCount: likeRes.likeCount,
        saved: saveRes.saved,
        saveCount: saveRes.saveCount,
      }));
    } catch {
      // وضعیت اولیه برای مهمان هم معتبر است؛ خطا را نادیده می‌گیریم
    }
  }, [slug]);

  const toggleLike = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true }));
    try {
      const res = await apiRequest<{ liked: boolean; likeCount: number }>(`/api/perfumes/${slug}/like`, {
        method: "POST",
      });
      setState((prev) => ({ ...prev, liked: res.liked, likeCount: res.likeCount, loading: false }));
    } catch (error) {
      setState((prev) => ({ ...prev, loading: false }));
      if (error instanceof ApiError && error.status === 401) goToLogin();
    }
  }, [slug, goToLogin]);

  const toggleSave = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true }));
    try {
      const res = await apiRequest<{ saved: boolean; saveCount: number }>(`/api/perfumes/${slug}/save`, {
        method: "POST",
      });
      setState((prev) => ({ ...prev, saved: res.saved, saveCount: res.saveCount, loading: false }));
    } catch (error) {
      setState((prev) => ({ ...prev, loading: false }));
      if (error instanceof ApiError && error.status === 401) goToLogin();
    }
  }, [slug, goToLogin]);

  return { ...state, toggleLike, toggleSave, refresh: fetchInitial };
}
