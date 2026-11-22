/** استایل درپوش‌های مشهور عطرسازها */
export interface PerfumerSignature {
  /** نام عطر */
  name: string;
  /** سال عرضه */
  year: number;
  /** خانه عطرسازی */
  house: string;
}

export interface Perfumer {
  /** اسلاگ انگلیسی */
  slug: string;
  /** نام فارسی */
  name: string;
  englishName: string;
  /** کشور */
  country: string;
  /** دوران فعالیت */
  active: string;
  /** بیوگرافی کامل فارسی */
  biography: string;
  /** شاهکارهای ساخت‌شده */
  signaturePerfumes: PerfumerSignature[];
  /** عطرهای همین کاتالوگ که این عطرساز در ساخت‌شان نقش داشته است */
  catalogSlugs: string[];
  /** مسیر عکس در public/perfumers — اختیاری؛ در نبود آن حرف اول نام نمایش داده می‌شود */
  image?: string;
}

/**
 * سازندگان مطرح عطر و ادکلن — ده عطرساز افسانه‌ای با بیوگرافی کامل؛
 * عکس‌های موجود از Wikimedia Commons با مجوز آزاد دریافت شده‌اند.
 */
export const perfumers: Perfumer[] = [
  {
    slug: "francois-demachy",
    name: "فرانسوا دماشی",
    englishName: "François Demachy",
    country: "فرانسه",
    active: "۲۰۰۶ تا امروز",
    biography:
      "فرانسوا دماشی، عطرساز انحصاری خانه دیور از سال ۲۰۰۶، از خودآموخته‌های نادر دنیای عطر است؛ مسیر حرفه‌ای‌اش را از عطرفروشی در گلاس آغاز کرد و پس از سال‌ها تجربه در شرکت‌های بزرگ، به دیور رسید. امضای او ترکیب جسورانه طبیعت با مهندسی دقیق است و ساواج را می‌توان پرتره‌ی عطرین مردان امروزی دانست. فارنهایت، دیور هوم و دیورلیت نیز از آثار ماندگار او در این خانه هستند.",
    signaturePerfumes: [
      { name: "ساواج", year: 2015, house: "دیور" },
      { name: "فارنهایت", year: 1988, house: "دیور" },
      { name: "دیور هوم", year: 2005, house: "دیور" },
    ],
    catalogSlugs: ["dior-sauvage"],
  },
  {
    slug: "alberto-morillas",
    name: "آلبرتو موریلاس",
    englishName: "Alberto Morillas",
    country: "سوئیس",
    active: "۱۹۸۰ تا امروز",
    biography:
      "آلبرتو موریلاس، متولد سوئیس و از خودآموخته‌های نادر دنیای عطر، بدون تحصیلات شیمی آبرسانی به یکی از استادان بزرگ شرکت فیرمنیش تبدیل شد و خالق بیش از ششصد عطر است. اکوا دی جیو، سی‌کی وان و گل کِنزو همگی امضای او هستند و سبکش شفاف، آبی و مینیمال شناخته می‌شود.",
    signaturePerfumes: [
      { name: "اکوا دی جیو", year: 1996, house: "جورجیو آرمانی" },
      { name: "سی‌کی وان", year: 1994, house: "کالوین کلاین" },
      { name: "گل کِنزو", year: 2000, house: "کِنزو" },
    ],
    catalogSlugs: ["giorgio-armani-acqua-di-gio"],
  },
  {
    slug: "jacques-cavallier-belletrud",
    name: "ژاک کاوالیه-بلترود",
    englishName: "Jacques Cavallier-Belletrud",
    country: "موناکو",
    active: "۲۰۱۲ تا امروز",
    biography:
      "ژاک کاوالیه-بلترود، عطرساز انحصاری لویی ویتون از سال ۲۰۱۲، فرزند یک عطرفروش موناکویی است که از نوجوانی در دنیای رایحه‌ها بزرگ شد. امضای او هارمونی نور و شفافیت با عمق چوب‌ها و چرم است و نویر دی فو نخستین شاهکار او برای کالکشن اختصاصی این خانه بود. لو ا دی ایسی هم از آثار جهانی‌شده اوست.",
    signaturePerfumes: [
      { name: "نویت دی فو", year: 2020, house: "لویی ویتون" },
      { name: "لو ا دی ایسی", year: 1992, house: "ایسی میاکه" },
      { name: "اومبر نوماود", year: 2018, house: "لویی ویتون" },
    ],
    catalogSlugs: ["louis-vuitton-nuit-de-feu"],
  },
  {
    slug: "jacques-polge",
    name: "ژاک پولژ",
    englishName: "Jacques Polge",
    country: "فرانسه",
    active: "۱۹۷۸ تا ۲۰۱۵",
    biography:
      "ژاک پولژ، نگهبان میراث عطری شانل از سال ۱۹۷۸ تا ۲۰۱۵، نزدیک به چهار دهه مسئول بازآفرینی تمام رایحه‌های این خانه بود. اگوییست، آلور، شانس و بلو دو شانل همگی امضای او هستند و پسرش الیویه نیز جانشین او در شانل شد.",
    signaturePerfumes: [
      { name: "اگوییست", year: 1990, house: "شانل" },
      { name: "آلور", year: 1996, house: "شانل" },
      { name: "شانس", year: 2003, house: "شانل" },
      { name: "بلو دو شانل", year: 2010, house: "شانل" },
    ],
    catalogSlugs: ["chanel-chance", "chanel-chance-tendre"],
  },
  {
    slug: "dominique-ropion",
    name: "دومینیک روپیون",
    englishName: "Dominique Ropion",
    country: "فرانسه",
    active: "۱۹۸۰ تا امروز",
    biography:
      "دومینیک روپیون، فرزند یک نقاش، از مدرسه عطرسازی گلاس به بزرگ‌ترین خانه عطری دنیا یعنی IFF رسید و امروز یکی از بزرگ‌ترین استادان زنده عطرنویسی است. ترکیب جسورانه گل‌ها و چوب‌ها امضای اوست؛ ترسور، آماریج و پرتره اوف ا لیدی از آثار ماندگار او در تاریخ عطر مدرن هستند.",
    signaturePerfumes: [
      { name: "ترسور", year: 1990, house: "لانکوم" },
      { name: "آماریج", year: 1991, house: "گنسی" },
      { name: "پرتره اوف ا لیدی", year: 2010, house: "فردریک مال" },
    ],
    catalogSlugs: ["lancome-la-vie-est-belle", "ysl-la-nuit-de-lhomme"],
  },
  {
    slug: "francis-kurkdjian",
    name: "فرانسیس کرکجیان",
    englishName: "Francis Kurkdjian",
    country: "فرانسه",
    active: "۱۹۹۵ تا امروز",
    biography:
      "فرانسیس کرکجیان، فرانسویِ ارمنی‌تبار، در ۲۴ سالگی با ساخت لومال برای ژان پل گوتیه شهرت جهانی گرفت و در سال ۲۰۰۹ خانه اختصاصی خودش، مزیون فرانسیس کرکجیان، را بنیان گذاشت. باکارات روج ۵۴۰ یکی از پرطرفدارترین عطرهای قرن اخیر و بی‌چون‌وچرا امضای اوست.",
    signaturePerfumes: [
      { name: "لومال", year: 1995, house: "ژان پل گوتیه" },
      { name: "باکارات روج ۵۴۰", year: 2015, house: "مزیون فرانسیس کرکجیان" },
      { name: "آمیریس", year: 2012, house: "مزیون فرانسیس کرکجیان" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "edmond-roudnitska",
    name: "ادموند رودنیتسکا",
    englishName: "Edmond Roudnitska",
    country: "فرانسه",
    active: "۱۹۳۰ تا ۱۹۸۰",
    biography:
      "ادموند رودنیتسکا (۱۹۰۵ تا ۱۹۹۶)، پیشگام و فیلسوف عطرنویسی مدرن، هنر عطر را به سطح یک اثر هنری رساند و مقاله‌هایش هنوز مرجع عطرسازان است. دیوریسیمو با نخستین استفاده بزرگ از هِدِیون انقلابی در صنعت بود و او ساواج را هم در همان خانه دیور خلق کرد. بنیان‌گذار بنیاد «آرت ا پارفوم» در گلاس نیز هست.",
    signaturePerfumes: [
      { name: "فام روچا", year: 1944, house: "روچا" },
      { name: "دیوریسیمو", year: 1956, house: "دیور" },
      { name: "او ساواج", year: 1966, house: "دیور" },
    ],
    catalogSlugs: ["dior-eau-sauvage"],
  },
  {
    slug: "olivier-cresp",
    name: "اولیویه کرسپ",
    englishName: "Olivier Cresp",
    country: "فرانسه",
    active: "۱۹۹۰ تا امروز",
    biography:
      "اولیویه کرسپ، متولد گلاس و از خانواده‌ای با ریشه در عطرفروشی، استاد شرکت فیرمنیش است. انجل، انقلابی در دنیای عطرهای گورماند، و لایت بلو از شناخته‌شده‌ترین آثار او هستند و در بلک اپیوم نیز یکی از هم‌پرفیومرها بوده است.",
    signaturePerfumes: [
      { name: "انجل", year: 1992, house: "تیری موگلر" },
      { name: "لایت بلو", year: 2003, house: "دولچه و گابانا" },
      { name: "بلک اپیوم", year: 2014, house: "ایو سن لورن" },
    ],
    catalogSlugs: ["ysl-black-opium"],
  },
  {
    slug: "creed-brothers",
    name: "اروین و اولیویه کرید",
    englishName: "Erwin & Olivier Creed",
    country: "فرانسه و بریتانیا",
    active: "۱۹۹۰ تا امروز",
    biography:
      "خانواده کرید با بیش از ۲۶۰ سال سابقه، قدیمی‌ترین خانه عطرسازی در حال فعالیت دنیاست؛ از لندنِ سال ۱۷۶۰ تا پاریسِ ۱۸۵۴. اونتوس را می‌توان مشهورترین ساختۀ آن‌ها در قرن اخیر دانست که توسط اولیویه کرید، نسل ششم، و پسرش اروین، نسل هفتم، خلق شد.",
    signaturePerfumes: [
      { name: "اونتوس", year: 2010, house: "کرید" },
      { name: "سیلور مونتین واتر", year: 1995, house: "کرید" },
      { name: "گرین ایریش توئید", year: 1974, house: "کرید" },
    ],
    catalogSlugs: ["creed-aventus-10th-anniversary"],
  },
  {
    slug: "ernest-beaux",
    name: "ارنست بو",
    englishName: "Ernest Beaux",
    country: "روسیه و فرانسه",
    active: "۱۹۱۰ تا ۱۹۶۰",
    biography:
      "ارنست بو (۱۸۸۱ تا ۱۹۶۰)، عطرساز روس‌تبار فرانسه و خالق شاهکار بی‌نظیر شانل شماره ۵ در سال ۱۹۲۱؛ او نخستین کسی بود که آلدئیدها را در چنین مقیاسی به کار گرفت و عطرنویسی مدرن را متحول کرد. شماره ۱۹، بوا د ایل و پورسیور شانل نیز از آثار او هستند.",
    signaturePerfumes: [
      { name: "شانل شماره ۵", year: 1921, house: "شانل" },
      { name: "بوا د ایل", year: 1926, house: "شانل" },
      { name: "شانل شماره ۱۹", year: 1970, house: "شانل" },
    ],
    catalogSlugs: [],
    image: "/perfumers/ernest-beaux.jpg",
  },
];

export function getPerfumers(): Perfumer[] {
  return perfumers;
}
