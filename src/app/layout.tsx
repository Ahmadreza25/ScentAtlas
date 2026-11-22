import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { siteConfig } from "@/lib/site-config";

import "./globals.css";

// فونت وزیرمتن (نسخه نقطه‌گرد) به‌صورت لوکال و خودمیزبان سرو می‌شود
// تا دانلود از Google Fonts به شبکه وابسته نباشد
const vazirmatn = localFont({
  src: "../fonts/Vazirmatn-RD-Variable.woff2",
  variable: "--font-vazirmatn",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} | مرجع فارسی معرفی عطر و نت‌های رایحه`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: ["عطر", "ادکلن", "نت عطر", "خانواده رایحه", "رایحه", "پرفیوم", "معرفی عطر"],
  authors: [{ name: siteConfig.name }],
  openGraph: {
    type: "website",
    locale: "fa_IR",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: `${siteConfig.name} | مرجع فارسی معرفی عطر و نت‌های رایحه`,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary",
    title: `${siteConfig.name} | مرجع فارسی معرفی عطر و نت‌های رایحه`,
    description: siteConfig.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f7f3" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1b34" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className={vazirmatn.variable} suppressHydrationWarning>
      <body className="flex min-h-svh flex-col antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
