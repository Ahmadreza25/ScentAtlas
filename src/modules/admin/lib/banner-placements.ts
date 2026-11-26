import type { BannerPlacement } from "@backend/repositories/banners";

export interface BannerPlacementInfo {
  value: BannerPlacement;
  label: string;
  /** توضیح کوتاه محل نمایش برای انتخابگر پنل */
  description: string;
  /** اندازه پیشنهادی تصویر برای همان جایگاه */
  recommendedSize: string;
  /** نسبت تصویر پیشنهادی */
  ratio: string;
}

/** جایگاه‌های بنر به ترتیب نمایش در سایت؛ پنل و صفحه‌های عمومی از همین فهرست استفاده می‌کنند */
export const bannerPlacements: BannerPlacementInfo[] = [
  {
    value: "home-top",
    label: "بالای صفحه اصلی",
    description: "بلافاصله بالای تیتر اصلی صفحه اصلی",
    recommendedSize: "۱۲۰۰×۴۰۰",
    ratio: "۳:۱",
  },
  {
    value: "home-middle",
    label: "میانه صفحه اصلی",
    description: "بین بخش سازندگان و عطرهای شاخص",
    recommendedSize: "۱۲۰۰×۴۰۰",
    ratio: "۳:۱",
  },
  {
    value: "home-bottom",
    label: "پایین صفحه اصلی",
    description: "بعد از مقالات و پیش از بخش پایانی",
    recommendedSize: "۱۲۰۰×۴۰۰",
    ratio: "۳:۱",
  },
  {
    value: "perfumes-top",
    label: "بالای فهرست عطرها",
    description: "بالای صفحه /perfumes و قبل از فیلترها",
    recommendedSize: "۱۲۰۰×۴۰۰",
    ratio: "۳:۱",
  },
  {
    value: "perfume-detail",
    label: "داخل صفحه عطر",
    description: "در انتهای صفحه هر عطر، بعد از محتوای اصلی",
    recommendedSize: "۱۲۰۰×۴۰۰",
    ratio: "۳:۱",
  },
  {
    value: "articles-top",
    label: "بالای فهرست مقالات",
    description: "بالای صفحه /articles و قبل از فهرست مقاله‌ها",
    recommendedSize: "۱۲۰۰×۴۰۰",
    ratio: "۳:۱",
  },
  {
    value: "article-detail",
    label: "داخل صفحه مقاله",
    description: "در انتهای هر مقاله، بعد از متن",
    recommendedSize: "۱۲۰۰×۴۰۰",
    ratio: "۳:۱",
  },
];

export const bannerPlacementLabels = Object.fromEntries(
  bannerPlacements.map((placement) => [placement.value, placement.label]),
) as Record<BannerPlacement, string>;
