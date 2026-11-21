/** نت‌های عطری — ده رایحه شاخص کاتالوگ با عکس واقعی از Wikimedia Commons */

export interface Note {
  /** اسلاگ انگلیسی نت */
  slug: string;
  /** نام فارسی */
  name: string;
  englishName: string;
  /** مسیر عکس در public/notes — اختیاری؛ در نبود آن حرف اول نام نمایش داده می‌شود */
  image?: string;
  /** صفحه جزئیات نت در فروشگاه مرجع */
  sourceUrl: string;
}

export const notes: Note[] = [
  {
    slug: "bergamot",
    name: "ترنج",
    englishName: "Bergamot",
    image: "/notes/bergamot.jpg",
    sourceUrl: "https://yaniperfume.com/notes/bergamot/",
  },
  {
    slug: "lavender",
    name: "اسطوخدوس",
    englishName: "Lavender",
    sourceUrl: "https://yaniperfume.com/notes/lavender/",
  },
  {
    slug: "oud",
    name: "عود",
    englishName: "Oud",
    image: "/notes/oud.jpg",
    sourceUrl: "https://yaniperfume.com/notes/oud/",
  },
  {
    slug: "rose",
    name: "گل رز",
    englishName: "Rose",
    sourceUrl: "https://yaniperfume.com/notes/rose/",
  },
  {
    slug: "vanilla",
    name: "وانیل",
    englishName: "Vanilla",
    image: "/notes/vanilla.jpg",
    sourceUrl: "https://yaniperfume.com/notes/vanilla/",
  },
  {
    slug: "cardamom",
    name: "هل",
    englishName: "Cardamom",
    sourceUrl: "https://yaniperfume.com/notes/cardamom/",
  },
  {
    slug: "vetiver",
    name: "وت‌ایور",
    englishName: "Vetiver",
    sourceUrl: "https://yaniperfume.com/notes/vetiver/",
  },
  {
    slug: "cinnamon",
    name: "دارچین",
    englishName: "Cinnamon",
    sourceUrl: "https://yaniperfume.com/notes/cinnamon/",
  },
  {
    slug: "jasmine",
    name: "گل یاس",
    englishName: "Jasmine",
    sourceUrl: "https://yaniperfume.com/notes/jasmine/",
  },
  {
    slug: "grapefruit",
    name: "گریپ‌فروت",
    englishName: "Grapefruit",
    sourceUrl: "https://yaniperfume.com/notes/grapefruit/",
  },
];

export function getNotes(): Note[] {
  return notes;
}
