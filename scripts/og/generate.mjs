// ساخت تصویر Open Graph 1200x630 برای اشتراک‌گذاری لینک‌ها
import sharp from "sharp";

const svg = `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg" dir="rtl">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0a0a0b"/>
      <stop offset="100%" stop-color="#1a1a1c"/>
    </linearGradient>
    <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#d4af37"/>
      <stop offset="50%" stop-color="#f0e6c8"/>
      <stop offset="100%" stop-color="#b8962e"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect x="0" y="0" width="1200" height="10" fill="url(#gold)"/>
  <rect x="0" y="620" width="1200" height="10" fill="url(#gold)"/>

  <!-- شیشه عطر شماتیک در سمت چپ -->
  <g transform="translate(200,315)">
    <rect x="-60" y="-120" width="120" height="240" rx="18" fill="#141416" stroke="url(#gold)" stroke-width="6"/>
    <rect x="-24" y="-160" width="48" height="48" rx="8" fill="url(#gold)"/>
    <rect x="-38" y="-60" width="76" height="140" rx="10" fill="none" stroke="#3a3527" stroke-width="3"/>
    <circle cx="0" cy="0" r="26" fill="none" stroke="url(#gold)" stroke-width="4"/>
  </g>

  <text x="1080" y="280" text-anchor="end" font-family="Tahoma, Arial, sans-serif" font-size="96" font-weight="bold" fill="url(#gold)">اطلس رایحه</text>
  <text x="1080" y="360" text-anchor="end" font-family="Tahoma, Arial, sans-serif" font-size="40" fill="#f5f2ea">Scent Atlas</text>
  <text x="1080" y="430" text-anchor="end" font-family="Tahoma, Arial, sans-serif" font-size="28" fill="#9a948a">مرجع فارسی عطرها، نت‌ها و خانواده‌های رایحه</text>
</svg>`;

await sharp(Buffer.from(svg)).png({ quality: 90 }).toFile("public/og.png");
console.log("og.png ساخته شد");
