import type { FragranceFamily, FragranceFamilyId } from "../types";

/** خانواده‌های اصلی رایحه — منبع مشترک سایت */
export const fragranceFamilies: FragranceFamily[] = [
  {
    id: "citrus",
    name: "مرکباتی",
    englishName: "Citrus",
    description: "رایحه‌های پرانرژی و براق از پوست مرکبات؛ انتخاب کلاسیک برای شروع روز و هوای گرم تابستان.",
    commonNotes: ["لیمو", "ترنج", "پرتقال", "گریپ‌فروت", "ماندارین"],
    bestSeasons: ["spring", "summer"],
    intensity: 2,
  },
  {
    id: "floral",
    name: "گلی",
    englishName: "Floral",
    description: "بزرگ‌ترین خانواده دنیای عطر؛ از گل‌های سفید و تازه تا گل‌های تیره و مخملی برای شب.",
    commonNotes: ["گل رز", "یاس", "زنبق", "شکوفه پرتقال", "پیونی", "توبروز"],
    bestSeasons: ["spring", "fall"],
    intensity: 3,
  },
  {
    id: "aquatic",
    name: "آبی و اقیانوسی",
    englishName: "Aquatic",
    description: "رایحه‌های دریایی و ملایم که حس نسیم اقیانوس و هوای بعد از باران را منتقل می‌کنند.",
    commonNotes: ["نت‌های دریایی", "کالون", "خیار", "ترنج", "باران"],
    bestSeasons: ["spring", "summer"],
    intensity: 2,
  },
  {
    id: "woody",
    name: "چوبی",
    englishName: "Woody",
    description: "گرما و عمق چوب‌های معطر مانند صندل و سدر؛ ستون فقرات بسیاری از عطرهای مردانه و یونیسکس.",
    commonNotes: ["صندل", "سدر", "وت‌ایور", "پاتیولی", "بتولا", "عود"],
    bestSeasons: ["fall", "winter"],
    intensity: 4,
  },
  {
    id: "oriental",
    name: "شرقی و عنبری",
    englishName: "Oriental & Amber",
    description: "خانواده گرم و اغواگر با عنبر، عود و رزین‌ها؛ مناسب شب‌های سرد و مجالس رسمی.",
    commonNotes: ["عنبر", "عود", "بخور", "لابدانوم", "بنزوئین", "وانیل"],
    bestSeasons: ["fall", "winter"],
    intensity: 5,
  },
  {
    id: "gourmand",
    name: "گورماند",
    englishName: "Gourmand",
    description: "رایحه‌های خوردنی از وانیل، شکلات و پرالین؛ شیرین، مخملی و به‌شدت به‌یادماندنی.",
    commonNotes: ["وانیل", "شکلات", "پرالین", "کارامل", "قهوه", "عسل"],
    bestSeasons: ["fall", "winter"],
    intensity: 4,
  },
  {
    id: "spicy",
    name: "ادویه‌ای",
    englishName: "Spicy",
    description: "گرما و هیجان از دارچین، هل و فلفل؛ پلی میان خانواده‌های تازه و شرقی.",
    commonNotes: ["دارچین", "هل", "فلفل سیاه", "فلفل صورتی", "زنجبیل", "میخک"],
    bestSeasons: ["fall", "winter"],
    intensity: 4,
  },
  {
    id: "fougere",
    name: "فوژر",
    englishName: "Fougère",
    description: "کلاسیک‌ترین الگوی عطر مردانه؛ مثلث اسطوخودوس، خزه بلوط و کومارین با حس تمیزی و سبزی.",
    commonNotes: ["اسطوخودوس", "خزه بلوط", "کومارین", "شمعدانی", "گشنیز"],
    bestSeasons: ["spring", "summer"],
    intensity: 3,
  },
];

export function getFamilyById(id: FragranceFamilyId) {
  return fragranceFamilies.find((family) => family.id === id);
}
