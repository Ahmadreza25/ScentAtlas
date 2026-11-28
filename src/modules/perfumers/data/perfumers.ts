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
 * سازندگان مطرح عطر و ادکلن — پنجاه عطرساز از دوره طلایی تا امروز با بیوگرافی کامل؛
 * پرتره‌های موجود از Wikimedia Commons با مجوز آزاد دریافت شده‌اند و عطرسازان بدون
 * پرترهٔ آزاد با حرف اول نام نمایش داده می‌شوند.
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
        image: "/perfumers/alberto-morillas.jpg",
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
    image: "/perfumers/edmond-roudnitska.jpg",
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
  {
    slug: "jean-carles",
    name: "ژان کارل",
    englishName: "Jean Carles",
    country: "فرانسه",
    active: "۱۹۲۰ تا ۱۹۶۰",
    biography:
      "ژان کارل، معلم بی‌بدیل عطرسازی قرن بیستم، نخست در خانه کوتیه استاد شد و بعد شاهکار میس دیور را آفرید. او روش علمی آموزش عطرسازی را بنیان گذاشت و آکادمی معروف خود را در گراس دایر کرد؛ تقریباً همه استادان نسل بعد از مدرسه او گذشته‌اند.",
    signaturePerfumes: [
      { name: "میس دیور", year: 1947, house: "دیور" },
      { name: "ما گریف", year: 1946, house: "کارون" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "jacques-guerlain",
    name: "ژاک گرلن",
    englishName: "Jacques Guerlain",
    country: "فرانسه",
    active: "۱۹۰۸ تا ۱۹۵۶",
    biography:
      "ژاک گرلن، نسل سوم سلسله گرلن، خالق باشکوه‌ترین فصل تاریخ این خانه است. شالیمار او را «شاهکار مطلق» می‌دانند و میتسوکو و لور بلو نیز ستون‌های سنت گرلن‌اند؛ جسارت او در ریختن وانیل به چایپرها افسانه است.",
    signaturePerfumes: [
      { name: "شالیمار", year: 1925, house: "گرلن" },
      { name: "میتسوکو", year: 1919, house: "گرلن" },
      { name: "لور بلو", year: 1912, house: "گرلن" },
    ],
    catalogSlugs: [],
    image: "/perfumers/jacques-guerlain.jpg",
  },
  {
    slug: "ernest-daltroff",
    name: "ارنست دالتروف",
    englishName: "Ernest Daltroff",
    country: "فرانسه",
    active: "۱۹۰۳ تا ۱۹۴۱",
    biography:
      "ارنست دالتروف، بنیان‌گذار خانه کارون، از خودآموخته‌های نابغه عطرسازی است. نت‌های تیره و باوقارش در نویتنوار و تباک بلوند، زبان کلاسیک عطر مردانه و زنانه دهه‌های میانی قرن را تعریف کردند.",
    signaturePerfumes: [
      { name: "ناویتنوار", year: 1911, house: "کارون" },
      { name: "تباک بلوند", year: 1919, house: "کارون" },
      { name: "نویل دو نوئل", year: 1912, house: "کارون" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "francois-coty",
    name: "فرانسوا کوتیه",
    englishName: "François Coty",
    country: "فرانسه",
    active: "۱۹۰۴ تا ۱۹۳۴",
    biography:
      "فرانسوا کوتیه، بنیان‌گذار امپراتوری کوتیه، صنعت عطر مدرن را با ترکیب هنر، بسته‌بندی لوکس و بازاریابی گسترده دگرگون کرد. لوریگان و شیپرِ او از نخستین استفاده‌کنندگان ممنوعه‌های مصنوعی‌اند و مدرسه گراس از دیوان او بیرون آمد.",
    signaturePerfumes: [
      { name: "لوریگان", year: 1905, house: "کوتیه" },
      { name: "شیپر", year: 1917, house: "کوتیه" },
      { name: "لِیمان", year: 1927, house: "کوتیه" },
    ],
    catalogSlugs: [],
    image: "/perfumers/francois-coty.jpg",
  },
  {
    slug: "paul-parquet",
    name: "پول پارکه",
    englishName: "Paul Parquet",
    country: "فرانسه",
    active: "۱۸۸۰ تا ۱۹۰۰",
    biography:
      "پول پارکه، عطرساز خانه اوبیگه‌تان، با آفرینش فوژر رویال انقلاب عطر مدرن را رقم زد؛ نخستین بار که یک مولکول مصنوعی (کومارین) به قلب یک عطر نشست و خانواده فوژر زاده شد.",
    signaturePerfumes: [
      { name: "فوژر رویال", year: 1882, house: "اوبیگه‌تان" },
    ],
        image: "/perfumers/paul-parquet.jpg",
catalogSlugs: [],
  },
  {
    slug: "paul-vacher",
    name: "پول واژه",
    englishName: "Paul Vacher",
    country: "فرانسه",
    active: "۱۹۴۰ تا ۱۹۷۰",
    biography:
      "پول واژه، استاد بزرگ فرانسوی و شریک آفرینش میس دیور در کنار ژان کارل، با دیورلینگ امضای خود را در تاریخ دیور ثبت کرد؛ سبک او گل‌های غنی با پس‌زمینه کلاسیک فرانسوی است.",
    signaturePerfumes: [
      { name: "میس دیور", year: 1947, house: "دیور" },
      { name: "دیورلینگ", year: 1963, house: "دیور" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "germaine-cellier",
    name: "ژرمن سلیره",
    englishName: "Germaine Cellier",
    country: "فرانسه",
    active: "۱۹۴۴ تا ۱۹۶۶",
    biography:
      "ژرمن سلیره، نخستین زن ستاره عطرسازی جهان، با بندیت و فراکاس رنگ و ریخته‌ای نو به عطر زنانه داد. او شیمی‌دان بود، با جسارت هرزه‌گل‌ها و آلد‌ها کار می‌کرد و شخصیتش به اندازه عطرهایش بی‌پروا بود.",
    signaturePerfumes: [
      { name: "بندیت", year: 1944, house: "روبر پیجه" },
      { name: "فراکاس", year: 1948, house: "روبر پیجه" },
      { name: "ون ور", year: 1945, house: "بلمان" },
    ],
    catalogSlugs: [],
    image: "/perfumers/germaine-cellier.jpg",
  },
  {
    slug: "henri-robert",
    name: "آنری روبر",
    englishName: "Henri Robert",
    country: "فرانسه",
    active: "۱۹۵۳ تا ۱۹۷۶",
    biography:
      "آنری روبر، جانشین ارنست بو در شنل، نگهبان سنت و پل گذر به مدرنیته بود؛ شماره ۱۹ و کریستال او با سبک سبز و تازه خود راهی نو برای زنانگی شنل گشودند.",
    signaturePerfumes: [
      { name: "شماره ۱۹ شنل", year: 1970, house: "شنل" },
      { name: "کریستال", year: 1974, house: "شنل" },
      { name: "پور موسیه", year: 1955, house: "شنل" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "jean-paul-guerlain",
    name: "ژان-پول گرلن",
    englishName: "Jean-Paul Guerlain",
    country: "فرانسه",
    active: "۱۹۵۸ تا ۲۰۱۴",
    biography:
      "ژان-پول گرلن، نسل چهارم سلسله گرلن، بیش از چهار دهه چهره عطرسازی این خانه بود. اَبی روج، وتيور و سامسارا از کلاسیک‌های اویند و دقت او در ترکیب مواد طبیعی به الگوی صنعت بدل شد.",
    signaturePerfumes: [
      { name: "اَبی روج", year: 1965, house: "گرلن" },
      { name: "سامسارا", year: 1989, house: "گرلن" },
      { name: "هریتاژ", year: 1992, house: "گرلن" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "guy-robert",
    name: "گی روبر",
    englishName: "Guy Robert",
    country: "فرانسه",
    active: "۱۹۵۰ تا ۱۹۹۰",
    biography:
      "گی روبر، از پرکارترین استادان قرن بیستم، کالشِ ارمس و مادام رُکاس را آفرید و جوایز متعدد صنعت را به خانه خود برد؛ سبک او هارمونی بی‌تکلف گل‌ها و چوب‌ها در چارچوب کلاسیک فرانسوی است.",
    signaturePerfumes: [
      { name: "کالش", year: 1961, house: "ارمس" },
      { name: "مادام رُکاس", year: 1960, house: "رُکاس" },
      { name: "گوچی شماره ۱", year: 1974, house: "گوچی" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "jean-claude-ellena",
    name: "ژان-کلود النا",
    englishName: "Jean-Claude Ellena",
    country: "فرانسه",
    active: "۱۹۷۸ تا ۲۰۱۶",
    biography:
      "ژان-کلود النا، شاعر مینیمالیسم عطری، دوازده سال عطرساز انحصاری ارمس بود و سبک «آبرنگی» خود را به آن خانه تزریق کرد. تر دی ارمس و سه‌گانه باغ‌ها با کمترین ماده بیشترین اثر را می‌سازند؛ فلسفه او در کتاب‌هایش نیز ماندگار است.",
    signaturePerfumes: [
      { name: "تر دی ارمس", year: 2006, house: "ارمس" },
      { name: "ان ژاردن سور لو نیل", year: 2005, house: "ارمس" },
      { name: "دکلراسیون", year: 1998, house: "کارتیر" },
    ],
    catalogSlugs: ["hermes-terre-dhermes"],
  },
  {
    slug: "thierry-wasser",
    name: "تیری واسر",
    englishName: "Thierry Wasser",
    country: "فرانسه",
    active: "۲۰۰۸ تا امروز",
    biography:
      "تیری واسر، عطرساز انحصاری گرلن از ۲۰۰۸ و نخست غیرخانواده‌ای که این مقام را گرفته، نگهبان گنجینه تاریخی خانه است و هم‌زمان مدرن‌ترین روی‌هایش را می‌نویسد؛ سفرهای میدانی او برای مواد خام افسانه صنعت است.",
    signaturePerfumes: [
      { name: "مون گرلن", year: 2017, house: "گرلن" },
      { name: "لا پتیت روب نویر", year: 2012, house: "گرلن" },
      { name: "لوم ایده‌آل", year: 2014, house: "گرلن" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "christine-nagel",
    name: "کریستین ناگل",
    englishName: "Christine Nagel",
    country: "سوئیس",
    active: "۲۰۰۰ تا امروز",
    biography:
      "کریستین ناگل، عطرساز انحصاری ارمس از ۲۰۱۴، با پیشینه شیمی و حساسیتی عجیب برای مواد خام، سی و سی و توپی د ارمس را آفرید؛ ساده اما به‌یادماندنی، امضای همیشگی اوست.",
    signaturePerfumes: [
      { name: "توپی د ارمس", year: 2017, house: "ارمس" },
      { name: "سی", year: 2013, house: "جورجیو آرمانی" },
      { name: "گالوپ د ارمس", year: 2016, house: "ارمس" },
    ],
        image: "/perfumers/christine-nagel.jpg",
catalogSlugs: [],
  },
  {
    slug: "olivier-polge",
    name: "اولیویه پولژ",
    englishName: "Olivier Polge",
    country: "فرانسه",
    active: "۲۰۰۹ تا امروز",
    biography:
      "اولیویه پولژ، پسر ژاک پولژ و عطرساز انحصاری کنونی شنل، با گابریل و شماره ۵ لُ زبان این خانه را برای نسل امروز بازنویسی می‌کند؛ بهایی که در فیرمنیش ساخت و سال ۲۰۱۵ به شنل برگشت.",
    signaturePerfumes: [
      { name: "گابریل", year: 2017, house: "شنل" },
      { name: "شماره ۵ لُ", year: 2016, house: "شنل" },
      { name: "میزیا", year: 2015, house: "شنل" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "sophia-grojsman",
    name: "سوفیا گروسمن",
    englishName: "Sophia Grojsman",
    country: "آمریکا",
    active: "۱۹۷۶ تا ۲۰۰۵",
    biography:
      "سوفیا گروسمن، متولد بلاروس و از تأثیرگذارترین عطرسازان آمریکا، با «مثلث گروسمن» فرمول‌بندی گل‌های مدرن را انقلابی کرد. پاریس، تروژه‌زور و اترنیتی همگی بر اساس ایده‌های او ساخته شده‌اند.",
    signaturePerfumes: [
      { name: "پاریس", year: 1983, house: "ایو سن‌لورن" },
      { name: "تره‌زور", year: 1990, house: "لانکوم" },
      { name: "اترنیتی", year: 1988, house: "کالون کلاین" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "louise-turner",
    name: "لوییز ترنر",
    englishName: "Louise Turner",
    country: "بریتانیا",
    active: "۱۹۹۰ تا امروز",
    biography:
      "لوییز ترنر، عطرساز بریتانیایی فیرمنیش، با سی‌کی وان انقلاب عطرهای اشتراکی و جنسیت‌حذف‌شده دهه نود را رقم زد؛ سبک او شفاف، تازه و بی‌رودربایستی است.",
    signaturePerfumes: [
      { name: "سی‌کی وان", year: 1994, house: "کالون کلاین" },
      { name: "سی‌کی بی", year: 1996, house: "کالون کلاین" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "carlos-benaim",
    name: "کارلوس بنعیم",
    englishName: "Carlos Benaïm",
    country: "آمریکا",
    active: "۱۹۷۶ تا امروز",
    biography:
      "کارلوس بنعیم، متولد مراکش و ستاره آی‌اف‌اف، خالق اوبشن و پلیژرز است و عضو تالار مشاهیر عطر آمریکا؛ نگاه او به قصه‌گویی عطری، دهه‌ها سلیقه بازار آمریکا را شکل داده است.",
    signaturePerfumes: [
      { name: "اوبشن", year: 1985, house: "کالون کلاین" },
      { name: "پلیژرز", year: 1995, house: "استی لودر" },
      { name: "رالف", year: 2000, house: "رالف لورن" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "harry-fremont",
    name: "هری فرمونت",
    englishName: "Harry Fremont",
    country: "آمریکا",
    active: "۱۹۸۸ تا امروز",
    biography:
      "هری فرمونت، از استادان فیرمنیش نیویورک و هم‌امضای سی‌کی وان و پولو بلو، استاد ترکیب تازگی آبی با بدنه چوبی است و دهه‌ها ستون عطرهای ورزشی آمریکاست.",
    signaturePerfumes: [
      { name: "سی‌کی وان", year: 1994, house: "کالون کلاین" },
      { name: "پولو بلو", year: 2003, house: "رالف لورن" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "annick-menardo",
    name: "آنیک مناردو",
    englishName: "Annick Ménardo",
    country: "فرانسه",
    active: "۱۹۸۷ تا امروز",
    biography:
      "آنیک مناردو، عطرساز روبره و استاد کنتراست‌ها، لولیتا لپیکا را به نماد گورماند عطر در دهه نود بدل کرد و بولگاری بلک با لاستیک و وانیل تیره‌اش یکی از پیشگامانه‌ترین عطرهای تاریخ است.",
    signaturePerfumes: [
      { name: "لولیتا لپیکا", year: 1997, house: "لولیتا لپیکا" },
      { name: "بولگاری بلک", year: 1998, house: "بولگاری" },
      { name: "بادی کوروس", year: 2000, house: "ایو سن‌لورن" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "olivia-giacobetti",
    name: "اولیویا جاکوبرتی",
    englishName: "Olivia Giacobetti",
    country: "فرانسه",
    active: "۱۹۸۵ تا امروز",
    biography:
      "اولیویا جاکوبرتی، بانوی ظریف‌ترین امضاهای معاصر، با فیلیسیکوس دیپتیک انجیر سبز را در عطر محبوب کرد؛ سبک شفاف و شاعرانه او با استفاده از غلظت‌های کواند از نشانه‌های عطر هنری امروزی است.",
    signaturePerfumes: [
      { name: "فیلیسیکوس", year: 1996, house: "دیپتیک" },
      { name: "پرمر فیگیه", year: 1994, house: "آرتیزان" },
      { name: "ل او د هیور", year: 2003, house: "فردریک مال" },
    ],
    catalogSlugs: [],
    image: "/perfumers/olivia-giacobetti.jpg",
  },
  {
    slug: "bertrand-duchaufour",
    name: "برتران دوشفور",
    englishName: "Bertrand Duchaufour",
    country: "فرانسه",
    active: "۱۹۹۴ تا امروز",
    biography:
      "برتران دوشفور، راوی سفرهای عطری، با تیمبوکتو و دزونگکا ادبیات سفر را در بطن عطر نشاند؛ تجربه‌های میدانی او از عطرهای سنتی سراسر جهان، جنس آثارش را بی‌نظیر کرده است.",
    signaturePerfumes: [
      { name: "تیمبوکتو", year: 2004, house: "آرتیزان" },
      { name: "دزونگکا", year: 2006, house: "آرتیزان" },
      { name: "ترورس دو بوسفور", year: 2010, house: "آرتیزان" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "maurice-roucel",
    name: "موریس روسل",
    englishName: "Maurice Roucel",
    country: "فرانسه",
    active: "۱۹۸۰ تا امروز",
    biography:
      "موریس روسل، از شیمی‌دان‌شده‌های معروف سیمفون اینترنشنال، با مسک کوبلی خان برای سرژ لوتن افسانه ساخت؛ تیک‌های مخملی موسک و گرمای هوس‌انگیز امضای اوست و ۲۴ فوبور و توکاد از دیگر آثار اویند.",
    signaturePerfumes: [
      { name: "مسک کوبلی خان", year: 1998, house: "سرژ لوتن" },
      { name: "۲۴ فوبور", year: 1995, house: "ارمس" },
      { name: "توکاد", year: 1994, house: "ایو رشه" },
    ],
    catalogSlugs: [],
    image: "/perfumers/maurice-roucel.jpg",
  },
  {
    slug: "christopher-sheldrake",
    name: "کریستوفر شلدراک",
    englishName: "Christopher Sheldrake",
    country: "بریتانیا",
    active: "۱۹۸۹ تا ۲۰۱۸",
    biography:
      "کریستوفر شلدراک، عطرساز اصلی مجموعه سرژ لوتن، با شرگی، آ لا نوی و فرمینه دو بوآ، دنیای تاریک و تئاتری لوتن را در عطر ساخته و بعدها مسئولیت عطرسازی شنل بیوته را نیز بر عهده گرفت.",
    signaturePerfumes: [
      { name: "شرگی", year: 2001, house: "سرژ لوتن" },
      { name: "آ لا نوی", year: 2000, house: "سرژ لوتن" },
      { name: "فرمینه دو بوآ", year: 1992, house: "سرژ لوتن" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "pierre-bourdon",
    name: "پیر بوردون",
    englishName: "Pierre Bourdon",
    country: "فرانسه",
    active: "۱۹۷۰ تا ۲۰۰۰",
    biography:
      "پیر بوردون، آفریننده کول واتر، با یک ایده جسورانه — گل نر با روح فوژر تازه — دهه هشتاد را تغییر داد؛ فرمینه دو بوآ نیز از کارهای شاخص او برای سرژ لوتن است.",
    signaturePerfumes: [
      { name: "کول واتر", year: 1988, house: "دیویدوف" },
      { name: "فرمینه دو بوآ", year: 1992, house: "سرژ لوتن" },
      { name: "دولچه ویتا", year: 1994, house: "دیور" },
    ],
    catalogSlugs: [],
    image: "/perfumers/pierre-bourdon.jpg",
  },
  {
    slug: "michel-almairac",
    name: "میشل آلمیراک",
    englishName: "Michel Almairac",
    country: "فرانسه",
    active: "۱۹۸۰ تا امروز",
    biography:
      "میشل آلمیراک، استاد روبره‌ت، خالق ای‌من تی‌ری موگلر و باس باتلد است؛ سبک او چوب‌های قهوه‌ای، ادویه‌های تیره و ساختارهای مردانه و محکم است و فلوچر در کنار پسرش ادامه دارد.",
    signaturePerfumes: [
      { name: "ای من", year: 1996, house: "تی‌ری موگلر" },
      { name: "باس باتلد", year: 1998, house: "هوگو باس" },
      { name: "پرادا امبر پور اوم", year: 2006, house: "پرادا" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "calice-becker",
    name: "کالیس بکر",
    englishName: "Calice Becker",
    country: "فرانسه",
    active: "۱۹۸۸ تا امروز",
    biography:
      "کالیس بکر، خالق ژادور، یکی از مهم‌ترین عطرهای زنانه تاریخ، و مدیر آموزشی مدرسه عطرسازی گوادان است؛ عطرهای او در قصه‌گویی گل‌ها روشن، تکنیک او بی‌نقص و تربیت نسل نو استادانش دیده می‌شود.",
    signaturePerfumes: [
      { name: "ژادور", year: 1999, house: "دیور" },
      { name: "تامی گرل", year: 1996, house: "تامی هیلفیگر" },
    ],
    catalogSlugs: ["dior-jadore"],
  },
  {
    slug: "anne-flipo",
    name: "آن فیپو",
    englishName: "Anne Flipo",
    country: "فرانسه",
    active: "۱۹۹۰ تا امروز",
    biography:
      "آن فیپو، از استادان فیرمنیش پاریس، در آفرینش لیبر و لِنوی د لوم نقش کلیدی داشت؛ گل‌های روشن با تارِ چوبی، امضای شناخته‌شده او در عطرهای مدرن مردانه و زنانه است.",
    signaturePerfumes: [
      { name: "لیبر", year: 2019, house: "ایو سن‌لورن" },
      { name: "لوم", year: 2006, house: "ایو سن‌لورن" },
    ],
    catalogSlugs: ["ysl-la-nuit-de-lhomme", "ysl-libre-le-parfum"],
  },
  {
    slug: "nathalie-lorson",
    name: "ناتالی لورسون",
    englishName: "Nathalie Lorson",
    country: "فرانسه",
    active: "۱۹۹۰ تا امروز",
    biography:
      "ناتالی لورسون، استاد فیرمنیش، با انکر نویر یک معماری جدید برای عطر ادبی ساخت؛ سبک او غلیظ، تاریک و مینیمال است و تمرکز بر یک نت ستاره‌ای.",
    signaturePerfumes: [
      { name: "انکر نویر", year: 2006, house: "لالیک" },
      { name: "امور امور", year: 2003, house: "کاشارل" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "quentin-bisch",
    name: "کوانتین بیش",
    englishName: "Quentin Bisch",
    country: "فرانسه",
    active: "۲۰۰۸ تا امروز",
    biography:
      "کوانتین بیش، ستاره نسل نو گوادان، با گوچی بلوم و کلوه نوماد نشان داد عطر گل مدرن می‌تواند جسورانه و ماندگار باشد؛ موسیقی‌دان سابق، ریتم را به فرمول‌هایش می‌آورد.",
    signaturePerfumes: [
      { name: "گوچی بلوم", year: 2017, house: "گوچی" },
      { name: "کلوه نوماد", year: 2018, house: "کلوه" },
      { name: "فلر نارکوتیک", year: 2014, house: "اکس نیهیلو" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "edouard-flechier",
    name: "ادوارد فلشیه",
    englishName: "Édouard Fléchier",
    country: "فرانسه",
    active: "۱۹۸۰ تا ۲۰۰۰",
    biography:
      "ادوارد فلشیه، خالق پوآزون، جسورانه‌ترین عطر دهه هشتاد را با توکسین‌های تاریک و لک‌های میوه‌ای ساخت؛ اون روز برای فردریک مال نیز یکی از بازتفسیرهای درخشان گل رز است.",
    signaturePerfumes: [
      { name: "پوآزون", year: 1985, house: "دیور" },
      { name: "اون روز", year: 2003, house: "فردریک مال" },
      { name: "دوئنده", year: 1994, house: "ای پوزو" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "honorine-blanc",
    name: "اونورین بلان",
    englishName: "Honorine Blanc",
    country: "فرانسه",
    active: "۱۹۹۶ تا امروز",
    biography:
      "اونورین بلان، استاد فیرمنیش نیویورک، با گود گرل یکی از پرتکرارترین موفقیت‌های عطر قرن بیست‌ویک را آفرید؛ تلفیق خوش‌بویی گورماند با ساختار تازه، امضای اوست.",
    signaturePerfumes: [
      { name: "گود گرل", year: 2016, house: "کارولینا هررا" },
      { name: "سی‌اچ کارولینا هررا", year: 2015, house: "کارولینا هررا" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "patricia-de-nicolai",
    name: "پاتریسیا دو نیکوله",
    englishName: "Patricia de Nicolaï",
    country: "فرانسه",
    active: "۱۹۸۹ تا امروز",
    biography:
      "پاتریسیا دو نیکوله، بنیان‌گذار برند خودش و از معدود زنان مدیر در عطر مستقل، با نیویورک و وی دو شاتو سنت خاندان گارلن‌ها (به‌عنوان نسل‌دار خاندان گرلن) را به زبان مدرن برده است؛ او از بنیان‌گذاران اسموتک هم هست.",
    signaturePerfumes: [
      { name: "نیویورک", year: 1989, house: "نیکوله" },
      { name: "وی دو شاتو", year: 1990, house: "نیکوله" },
      { name: "روز پیونه", year: 1998, house: "نیکوله" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "bruno-jovanovic",
    name: "برونو یوانوویچ",
    englishName: "Bruno Jovanovic",
    country: "فرانسه",
    active: "۲۰۰۲ تا امروز",
    biography:
      "برونو یوانوویچ، عطرساز اصلی فردریک مال در آمریکا، با وتيور اکستراordinaire و فرنچ لاور سبک مینیمال و معماری‌محور مال را شکل داده است؛ کم‌حرف، دقیق و امروزی.",
    signaturePerfumes: [
      { name: "وتيور اکستراordinaire", year: 2002, house: "فردریک مال" },
      { name: "فرنچ لاور", year: 2007, house: "فردریک مال" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "frank-voelkl",
    name: "فرانک فوکل",
    englishName: "Frank Voelkl",
    country: "آمریکا",
    active: "۲۰۰۳ تا امروز",
    biography:
      "فرانک فوکل، استاد فیرمنیش، خالق سنتال ۳۳ است؛ عطری که صنعت عطر نیش را به قلب بازار جهانی برد. صندل شیری و لمسیِ او معیار دهه ۲۰۱۰ شد و گلوسیه یو نیز از آثار پرطرفدارش است.",
    signaturePerfumes: [
      { name: "سنتال ۳۳", year: 2011, house: "لولا بو" },
      { name: "گلوسیه یو", year: 2017, house: "گلوسیه" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "jerome-epinette",
    name: "ژروم اپینت",
    englishName: "Jérôme Epinette",
    country: "فرانسه",
    active: "۲۰۰۳ تا امروز",
    biography:
      "ژروم اپینت، عطرساز پرکار روبره‌ت در نیویورک، صدای عطری برندهای نیش مدرن است؛ گیپسی واتر و بال دافریک برای بریدو، سبک او را نشان می‌دهند: مخمل‌های روشن، رایحه‌های جاده‌ای و ریتم امروز.",
    signaturePerfumes: [
      { name: "گیپسی واتر", year: 2008, house: "بریدو" },
      { name: "بال دافریک", year: 2009, house: "بریدو" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "annick-goutal",
    name: "آنیک گوتال",
    englishName: "Annick Goutal",
    country: "فرانسه",
    active: "۱۹۷۶ تا ۱۹۹۹",
    biography:
      "آنیک گوتال، پیانیست سابق و بنیان‌گذار برند خود، عطر را به قصه‌های شخصی بدل کرد؛ اود آدرین با ترنج و سنبل تازه‌اش یکی از امضاهای تاریخی عطر هنری فرانسه است.",
    signaturePerfumes: [
      { name: "اود آدرین", year: 1981, house: "آنیک گوتال" },
      { name: "پاسیون", year: 1976, house: "آنیک گوتال" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "daniela-andrier",
    name: "دانیلا آنتری",
    englishName: "Daniela Andrier",
    country: "فرانسه",
    active: "۱۹۹۱ تا امروز",
    biography:
      "دانیلا آنتری، عطرساز اختصاصی پرادا، با مجموعه انفیوژن دی‌آیریس و کندی، حس‌وحال مینیمال ایتالیایی و گورماندی خنده‌دار را در یک خانه گرد آورد؛ ارکستراسیون دقیق و روشن امضای اوست.",
    signaturePerfumes: [
      { name: "انفیوژن د‌آیریس", year: 2007, house: "پرادا" },
      { name: "کندی", year: 2011, house: "پرادا" },
      { name: "پرادا اوپورا", year: 2004, house: "پرادا" },
    ],
    catalogSlugs: [],
  },
  {
    slug: "antoine-lie",
    name: "آنتوان لی",
    englishName: "Antoine Lie",
    country: "فرانسه",
    active: "۱۹۹۸ تا امروز",
    biography:
      "آنتوان لی، بی‌پرواترین آوانگارد عطر معاصر، با کریستال نویر برای ورساچی تاریکی را جذاب کرد و سکرسیون مگنیفیک برای اتا لیبر د اورانژ مرزهای ممنوع را جابه‌جا نمود.",
    signaturePerfumes: [
      { name: "کریستال نویر", year: 2004, house: "ورساچی" },
      { name: "سکرسیون مگنیفیک", year: 2006, house: "اتا لیبر د اورانژ" },
    ],
    catalogSlugs: ["versace-crystal-noir"],
  },
  {
    slug: "roja-dove",
    name: "روجار دو",
    englishName: "Roja Dove",
    country: "بریتانیا",
    active: "۱۹۸۶ تا امروز",
    biography:
      "روژا داو، شاگرد مدرسه بریتانیایی و بنیان‌گذار برند خود، از شناخته‌شده‌ترین چهره‌های عطر لوکس است؛ الیزیوم و آثار عود با کیفیت‌سنجی سختگیرانه و مواد گران‌قیمتش معیار برند او شده‌اند.",
    signaturePerfumes: [
      { name: "الیزیوم", year: 2017, house: "روجار پارفوم" },
      { name: "عود", year: 2011, house: "روجار پارفوم" },
      { name: "عنبر عود", year: 2013, house: "روجار پارفوم" },
    ],
    catalogSlugs: [],
    image: "/perfumers/roja-dove.jpg",
  },
  {
    slug: "jean-louis-sieuzac",
    name: "ژان-لویی سیوزاک",
    englishName: "Jean-Louis Sieuzac",
    country: "فرانسه",
    active: "۱۹۶۰ تا ۲۰۰۰",
    biography:
      "ژان-لویی سیوزاک، از استادان نسل طلایی فرانسه، هم‌آفرین اوبیوم و فارنهایت است؛ دو عطری که هر یک انقلاب فرهنگی خودشان را رقم زدند. تن‌های ادویه‌ای تیره و هارمونی جسورانه امضای اوست.",
    signaturePerfumes: [
      { name: "اوبیوم", year: 1977, house: "ایو سن‌لورن" },
      { name: "فارنهایت", year: 1988, house: "دیور" },
    ],
    catalogSlugs: ["dior-fahrenheit"],
  },
];

export function getPerfumers(): Perfumer[] {
  return perfumers;
}
