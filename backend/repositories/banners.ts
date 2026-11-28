import { getDb } from "../db";

/** جایگاه‌های نمایش بنر در سایت؛ هر جایگاه در یک بخش عمومی رندر می‌شود */
export type BannerPlacement =
  | "home-top"
  | "home-middle"
  | "home-bottom"
  | "perfumes-top"
  | "perfume-detail"
  | "articles-top"
  | "article-detail";

export interface Banner {
  id: number;
  title: string;
  /** زیرعنوان روی کارت بنر — اختیاری */
  subtitle: string | null;
  /** برچسب فراخوان (CTA) — اختیاری؛ فقط با لینک معنا دارد */
  ctaLabel: string | null;
  imageUrl: string;
  linkUrl: string | null;
  placement: BannerPlacement;
  startsAt: string | null;
  endsAt: string | null;
  active: boolean;
  sortOrder: number;
}

export interface BannerInput {
  title: string;
  subtitle?: string | null;
  ctaLabel?: string | null;
  imageUrl: string;
  linkUrl?: string | null;
  placement: BannerPlacement;
  startsAt?: string | null;
  endsAt?: string | null;
  active?: boolean;
  sortOrder?: number;
}

interface BannerRow {
  id: number;
  title: string;
  subtitle: string | null;
  cta_label: string | null;
  image_url: string;
  link_url: string | null;
  placement: BannerPlacement;
  starts_at: string | null;
  ends_at: string | null;
  active: number;
  sort_order: number;
}

const bannerSelect = `
  SELECT id, title, subtitle, cta_label, image_url, link_url, placement, starts_at, ends_at, active, sort_order
  FROM banners
`;

function toBanner(row: BannerRow): Banner {
  return {
    id: Number(row.id),
    title: row.title,
    subtitle: row.subtitle,
    ctaLabel: row.cta_label,
    imageUrl: row.image_url,
    linkUrl: row.link_url,
    placement: row.placement,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    active: row.active === 1,
    sortOrder: Number(row.sort_order),
  };
}

export function listBanners(): Banner[] {
  const rows = getDb()
    .prepare(`${bannerSelect} ORDER BY placement, sort_order, id DESC`)
    .all() as unknown as BannerRow[];
  return rows.map(toBanner);
}

/** بنرهای قابل نمایش: فعال و داخل بازه تاریخ (تاریخ خالی یعنی بدون محدودیت) */
export function listActiveBanners(placement: BannerPlacement): Banner[] {
  // تاریخ امروز در SQL محاسبه می‌شود تا رندر استاتیک صفحه اصلی به مقدار غیرثابت JS وابسته نباشد
  const rows = getDb()
    .prepare(
      `${bannerSelect}
       WHERE placement = ? AND active = 1
         AND (starts_at IS NULL OR starts_at = '' OR starts_at <= date('now'))
         AND (ends_at IS NULL OR ends_at = '' OR ends_at >= date('now'))
       ORDER BY sort_order, id DESC`,
    )
    .all(placement) as unknown as BannerRow[];
  return rows.map(toBanner);
}

export function createBanner(input: BannerInput): Banner {
  const result = getDb()
    .prepare(
      `INSERT INTO banners (title, subtitle, cta_label, image_url, link_url, placement, starts_at, ends_at, active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      input.title.trim(),
      input.subtitle?.trim() || null,
      input.ctaLabel?.trim() || null,
      input.imageUrl.trim(),
      input.linkUrl?.trim() || null,
      input.placement,
      input.startsAt?.trim() || null,
      input.endsAt?.trim() || null,
      input.active === false ? 0 : 1,
      input.sortOrder ?? 0,
    );

  const row = getDb()
    .prepare(`${bannerSelect} WHERE id = ?`)
    .get(Number(result.lastInsertRowid)) as unknown as BannerRow;
  return toBanner(row);
}

export function updateBanner(id: number, input: Partial<BannerInput>): Banner | undefined {
  const current = getDb().prepare(`${bannerSelect} WHERE id = ?`).get(id) as unknown as BannerRow | undefined;
  if (!current) return undefined;

  const next = {
    title: input.title?.trim() ?? current.title,
    subtitle: input.subtitle === undefined ? current.subtitle : input.subtitle?.trim() || null,
    ctaLabel: input.ctaLabel === undefined ? current.cta_label : input.ctaLabel?.trim() || null,
    imageUrl: input.imageUrl?.trim() ?? current.image_url,
    linkUrl: input.linkUrl === undefined ? current.link_url : input.linkUrl?.trim() || null,
    placement: input.placement ?? current.placement,
    startsAt: input.startsAt === undefined ? current.starts_at : input.startsAt?.trim() || null,
    endsAt: input.endsAt === undefined ? current.ends_at : input.endsAt?.trim() || null,
    active: input.active === undefined ? current.active : input.active ? 1 : 0,
    sortOrder: input.sortOrder ?? current.sort_order,
  };

  getDb()
    .prepare(
      `UPDATE banners SET title = ?, subtitle = ?, cta_label = ?, image_url = ?, link_url = ?, placement = ?,
        starts_at = ?, ends_at = ?, active = ?, sort_order = ? WHERE id = ?`,
    )
    .run(
      next.title,
      next.subtitle,
      next.ctaLabel,
      next.imageUrl,
      next.linkUrl,
      next.placement,
      next.startsAt,
      next.endsAt,
      next.active,
      next.sortOrder,
      id,
    );

  const row = getDb().prepare(`${bannerSelect} WHERE id = ?`).get(id) as unknown as BannerRow;
  return toBanner(row);
}

export function deleteBanner(id: number): boolean {
  const result = getDb().prepare("DELETE FROM banners WHERE id = ?").run(id);
  return Number(result.changes) > 0;
}

export function countBanners(): { total: number; active: number } {
  const db = getDb();
  const total = db.prepare("SELECT COUNT(*) AS c FROM banners").get() as { c: number };
  const active = db.prepare("SELECT COUNT(*) AS c FROM banners WHERE active = 1").get() as { c: number };
  return { total: Number(total.c), active: Number(active.c) };
}
