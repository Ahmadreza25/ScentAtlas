import "@testing-library/jest-dom/vitest";

// تست‌ها دیتابیس واقعی `data/` را دست نمی‌زنند؛ هر worker حافظه مستقل خودش را دارد.
process.env.SCENT_ATLAS_DB = ":memory:";
