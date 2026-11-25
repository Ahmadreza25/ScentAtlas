import type { PerfumeFormValues } from "@backend/repositories/admin-perfumes";
import { joinList, splitList, type PerfumeFormInput } from "./schemas";

/** مقادیر دیتابیس را به شکل فرم (متن‌های جداشده با ویرگول) برمی‌گرداند */
export function toPerfumeFormInput(values: PerfumeFormValues): PerfumeFormInput {
  return {
    slug: values.slug,
    name: values.name,
    englishName: values.englishName,
    brand: values.brand,
    englishBrand: values.englishBrand,
    familyId: values.familyId,
    gender: values.gender,
    concentration: values.concentration,
    year: values.year,
    description: values.description,
    topNotes: joinList(values.topNotes),
    heartNotes: joinList(values.heartNotes),
    baseNotes: joinList(values.baseNotes),
    volumes: joinList(values.volumes),
    occasions: joinList(values.occasions),
    tags: joinList(values.tags),
    seasons: values.seasons,
    longevity: values.longevity,
    sillage: values.sillage,
    perfumer: values.perfumer ?? "",
    image: values.image ?? "",
    seoTitle: values.seoTitle ?? "",
    seoDescription: values.seoDescription ?? "",
    status: values.status,
    featured: values.featured ?? false,
  };
}

/** تبدیل مقادیر فرم (متن‌های جداشده با ویرگول) به شکل ذخیره‌سازی در ریپازیتوری */
export function toPerfumeValues(input: PerfumeFormInput): PerfumeFormValues {
  return {
    slug: input.slug,
    name: input.name,
    englishName: input.englishName,
    brand: input.brand,
    englishBrand: input.englishBrand,
    familyId: input.familyId,
    gender: input.gender,
    concentration: input.concentration,
    year: input.year,
    description: input.description,
    topNotes: splitList(input.topNotes),
    heartNotes: splitList(input.heartNotes),
    baseNotes: splitList(input.baseNotes),
    seasons: input.seasons,
    longevity: input.longevity,
    sillage: input.sillage,
    perfumer: input.perfumer || null,
    image: input.image || null,
    volumes: splitList(input.volumes),
    occasions: splitList(input.occasions),
    tags: splitList(input.tags),
    seoTitle: input.seoTitle || null,
    seoDescription: input.seoDescription || null,
    status: input.status,
    featured: input.featured,
  };
}
