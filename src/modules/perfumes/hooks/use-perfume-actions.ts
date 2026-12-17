"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, apiRequest } from "@/lib/api-client";
import {
  getPerfumeActionState,
  setPerfumeActionState,
  subscribePerfumeAction,
} from "../lib/actions-store";

export function usePerfumeActions(slug: string) {
  const router = useRouter();
  const [state, setState] = useState(() => getPerfumeActionState(slug));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const update = () => setState(getPerfumeActionState(slug));
    update();
    return subscribePerfumeAction(slug, update);
  }, [slug]);

  /** مهمان‌ها را برای لایک/ذخیره به صفحهٔ ورود با بازگشت به همان صفحه می‌فرستد */
  const goToLogin = useCallback(() => {
    const next = `${window.location.pathname}${window.location.search}`;
    router.push(`/login?next=${encodeURIComponent(next)}`);
  }, [router]);

  const toggleLike = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ liked: boolean; likeCount: number }>(`/api/perfumes/${slug}/like`, {
        method: "POST",
      });
      setPerfumeActionState(slug, {
        ...getPerfumeActionState(slug),
        liked: res.liked,
        likeCount: res.likeCount,
      });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) goToLogin();
    } finally {
      setLoading(false);
    }
  }, [slug, goToLogin]);

  const toggleSave = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ saved: boolean; saveCount: number }>(`/api/perfumes/${slug}/save`, {
        method: "POST",
      });
      setPerfumeActionState(slug, {
        ...getPerfumeActionState(slug),
        saved: res.saved,
        saveCount: res.saveCount,
      });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) goToLogin();
    } finally {
      setLoading(false);
    }
  }, [slug, goToLogin]);

  return { ...state, loading, toggleLike, toggleSave };
}
