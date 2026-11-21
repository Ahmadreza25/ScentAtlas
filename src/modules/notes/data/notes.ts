import type { FragranceFamilyId } from "@/modules/notes/types";

/** جای رایج نت در هرم عطر */
export type NotePosition = "top" | "heart" | "base" | "multi";

export const notePositionLabels: Record<NotePosition, string> = {
  top: "نت آغازین",
  heart: "نت میانی (قلب)",
  base: "نت پایه",
  multi: "آغازین تا پایه",
};

export interface Note {
  /** اسلاگ انگلیسی نت */
  slug: string;
  /** نام فارسی */
  name: string;
  englishName: string;
  /** توضیحات کامل نت */
  description: string;
  /** جای رایج نت در هرم عطر */
  position: NotePosition;
  /** شدت رایحه از ۱ تا ۱۰ */
  intensity: number;
  /** خانواده‌های رایحه‌ای که این نت در آن‌ها پرکاربرد است */
  families: FragranceFamilyId[];
  /** مسیر عکس در public/notes — اختیاری؛ در نبود آن حرف اول نام نمایش داده می‌شود */
  image?: string;
}

/**
 * نت‌های عطری — ده رایحه شاخص کاتالوگ با توضیحات کامل؛
 * عکس‌های موجود از Wikimedia Commons با مجوز آزاد دریافت شده‌اند.
 */
export const notes: Note[] = [
  {
    slug: "bergamot",
    name: "ترنج",
    englishName: "Bergamot",
    position: "top",
    intensity: 7,
    families: ["citrus", "fougere"],
    description:
      "ترنج، مرکباتِ ایتالیای جنوبی، امضای تقریباً تمام عطرهای کلاسیک و مدرن است؛ رایحه‌ای ترش، تلخِ ملایم و در عین حال میوه‌ای که انرژی و درخشندگی را به نت‌های آغازین می‌دهد. تقریباً هیچ عطر تازه‌ای بدون ترنج ساخته نمی‌شود و وجود آن تفاوت اصلی عطرهای امروزی با کلاسیک‌های قدیمی است.",
    image: "/notes/bergamot.jpg",
  },
  {
    slug: "lavender",
    name: "اسطوخدوس",
    englishName: "Lavender",
    position: "multi",
    intensity: 6,
    families: ["fougere", "oriental"],
    description:
      "اسطوخدوس ستون فقرات عطرنویسی مردانه است؛ رایحه‌ای گل‌دار، خنک و دارویی که آرامش و شیک‌بودن را همزمان منتقل می‌کند. از فوژرهای کلاسیک دهه‌های گذشته تا ترکیب‌های جسورانه با وانیل و کهربا در عطرهای مدرن، تقریباً همیشه حاضر است.",
  },
  {
    slug: "oud",
    name: "عود",
    englishName: "Oud",
    position: "base",
    intensity: 9,
    families: ["woody", "oriental"],
    description:
      "عود، چوبِ معطر و گران‌قیمت خاورمیانه، سنگین‌ترین و اغواگرانه‌ترین نت دنیای عطر است؛ دودی، چرمی و تلخِ شیرین. چند قطره از آن کل شخصیت یک عطر را به شاهکاری شرقی تبدیل می‌کند و محبوبیتش در سال‌های اخیر مرزهای خاورمیانه را هم درنوردیده است.",
    image: "/notes/oud.jpg",
  },
  {
    slug: "rose",
    name: "گل رز",
    englishName: "Rose",
    position: "heart",
    intensity: 7,
    families: ["floral", "oriental"],
    description:
      "رز، ملکه گل‌ها در عطرنویسی؛ از تازگی گلاب تازه تا عمق تاریک رز دمشقی طیف کاملی از رایحه‌ها را پوشش می‌دهد. گل‌دار، عسلی و کمی تند؛ هم در عطرهای زنانه کلاسیک و هم جسورانه در ترکیب‌های مردانه مدرن استفاده می‌شود.",
  },
  {
    slug: "vanilla",
    name: "وانیل",
    englishName: "Vanilla",
    position: "base",
    intensity: 8,
    families: ["gourmand", "oriental"],
    description:
      "وانیل، گرم‌ترین و دوست‌داشتنی‌ترین نت پایه؛ شیرین، کرمی و اعتیادآور. حس خوش‌بو بودن و آغوش را منتقل می‌کند و ستون هر عطر گورماند و شرقی است. غلاف‌های وانیل ماداگاسکاری باکیفیت‌ترین منبع این نت در دنیا هستند.",
    image: "/notes/vanilla.jpg",
  },
  {
    slug: "cardamom",
    name: "هل",
    englishName: "Cardamom",
    position: "top",
    intensity: 6,
    families: ["spicy", "oriental"],
    description:
      "هل، ادویه‌ای خنک و تند با ته‌مایه‌ای کاملاً متمایز؛ ترکیبی از تازگی مرکبات و گرمای ادویه که هیجان و جسارت را به نت‌های آغازین می‌دهد. ستاره عطرهای شبانه مدرن و امضای بسیاری از عطرهای محبوب قرارهای آخر هفته است.",
  },
  {
    slug: "vetiver",
    name: "وت‌ایور",
    englishName: "Vetiver",
    position: "base",
    intensity: 7,
    families: ["woody", "citrus"],
    description:
      "وت‌ایور، ریشه‌ی خاکی و دودی گیاهی از هند و هائیتی؛ خشک، سبز و زمینی. به عطرها عمق، وقار و پایداری می‌دهد و در عطرهای مردانه کلاسیک و مدرن از پرکاربردترین نت‌های پایه محسوب می‌شود.",
  },
  {
    slug: "cinnamon",
    name: "دارچین",
    englishName: "Cinnamon",
    position: "heart",
    intensity: 7,
    families: ["spicy", "oriental"],
    description:
      "دارچین، ادویه‌ای گرم، شیرین و تند؛ حس نان تازه از فر و شب‌های زمستانی را به عطر می‌آورد. در قلب عطرهای شرقی و گورماند، اغواگری را دو برابر می‌کند و با وانیل و تونکا ترکیبی فراموش‌نشدنی می‌سازد.",
  },
  {
    slug: "jasmine",
    name: "گل یاس",
    englishName: "Jasmine",
    position: "heart",
    intensity: 7,
    families: ["floral", "oriental"],
    description:
      "یاس، گلِ شب و یکی از مهم‌ترین گل‌های عطرنویسی؛ رایحه‌ای گل‌دار، مخملی و کمی حیوانی که قلب عطرهای زنانه را می‌سازد و به ترکیب‌ها عمق و اغواگری می‌دهد. اسانس یاس از گل‌های چیده‌شده در شب برداشت می‌شود.",
  },
  {
    slug: "grapefruit",
    name: "گریپ‌فروت",
    englishName: "Grapefruit",
    position: "top",
    intensity: 6,
    families: ["citrus", "aquatic"],
    description:
      "گریپ‌فروت، مرکباتِ تلخ‌شیرین مدرن؛ تازه‌تر و تلخ‌تر از پرتقال، با تلخیِ مشخصی که عطرهای امروزی را از کلاسیک‌ها جدا می‌کند. امضای عطرهای تازه و آفتابی دهه اخیر است.",
  },
];

export function getNotes(): Note[] {
  return notes;
}
