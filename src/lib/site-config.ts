export const siteConfig = {
  name: "اطلس رایحه",
  englishName: "Scent Atlas",
  description:
    "مرجع فارسی معرفی عطرها، نت‌ها و خانواده‌های رایحه؛ از نت آغازین تا پایه را به زبان ساده کشف کنید و عطر مناسب خود را پیدا کنید.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  nav: [
    { title: "خانه", href: "/" },
    { title: "عطرها", href: "/perfumes" },
    { title: "برندها", href: "/brands" },
    { title: "معرفی عطر", href: "/perfumes/share" },
    { title: "نت‌ها و رایحه‌ها", href: "/notes" },
    { title: "مقالات", href: "/articles" },
    { title: "درباره ما", href: "/about" },
  ],
} as const;
