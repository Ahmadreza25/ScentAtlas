"use client";

import { apiRequest } from "@/lib/api-client";

export interface PerfumeActionState {
  liked: boolean;
  saved: boolean;
  likeCount: number;
  saveCount: number;
}

const EMPTY: PerfumeActionState = { liked: false, saved: false, likeCount: 0, saveCount: 0 };

const cache = new Map<string, PerfumeActionState>();
const listeners = new Map<string, Set<() => void>>();
const requested = new Set<string>();
let pending = new Set<string>();
let timer: ReturnType<typeof setTimeout> | null = null;

/** وضعیت فعلی یک عطر (در صورت نبود کش، مقدار خنثی) */
export function getPerfumeActionState(slug: string): PerfumeActionState {
  return cache.get(slug) ?? EMPTY;
}

/** به‌روزرسانی وضعیت و اطلاع به همهٔ کارت‌های همان عطر (مثلاً کارت تکراری در اسلایدرها) */
export function setPerfumeActionState(slug: string, state: PerfumeActionState) {
  cache.set(slug, state);
  listeners.get(slug)?.forEach((listener) => listener());
}

/**
 * اشتراک کارت در وضعیت یک عطر.
 * درخواست‌های اولیهٔ همهٔ کارت‌های یک صفحه در یک تیک جمع و با یک فراخوانی دسته‌ای ارسال می‌شوند.
 */
export function subscribePerfumeAction(slug: string, listener: () => void) {
  let listenersForSlug = listeners.get(slug);
  if (!listenersForSlug) {
    listenersForSlug = new Set();
    listeners.set(slug, listenersForSlug);
  }
  listenersForSlug.add(listener);

  if (!cache.has(slug) && !requested.has(slug)) {
    requested.add(slug);
    pending.add(slug);
    if (!timer) {
      timer = setTimeout(() => {
        timer = null;
        void flushPending();
      }, 0);
    }
  }

  return () => {
    listenersForSlug!.delete(listener);
    if (listenersForSlug!.size === 0) listeners.delete(slug);
  };
}

async function flushPending() {
  const slugs = [...pending];
  pending = new Set();
  if (slugs.length === 0) return;

  try {
    const states = await apiRequest<Record<string, PerfumeActionState>>(
      `/api/perfumes/actions?slugs=${encodeURIComponent(slugs.join(","))}`,
    );
    for (const slug of slugs) {
      if (states[slug]) setPerfumeActionState(slug, states[slug]);
    }
  } catch {
    // خطای شبکه را نادیده می‌گیریم؛ وضعیت خنثی می‌ماند و با اولین تعامل دوباره پر می‌شود
    for (const slug of slugs) requested.delete(slug);
  }
}
