import { openDB } from "idb";
export const cats = [
  "عسل و مربا",
  "سفال و سرامیک",
  "نان و شیرینی",
  "حصیربافی",
  "خشکبار",
  "پارچه و بافت",
  "دمنوش",
  "چوبی",
  "بسته هدیه",
];
export const pictures = [0, 1, 2, 3, 6, 5, 8, 9, 10];
export const stages = [
  "پرداخت‌شده",
  "در حال آماده‌سازی",
  "ارسال‌شده",
  "تحویل‌شده",
];
export const num = (v: number) => v.toLocaleString("fa-IR");
export const money = (v: number) => num(v) + " تومان";
export const date = (v: number) =>
  new Date(v).toLocaleString("fa-IR-u-ca-persian", {
    dateStyle: "short",
    timeStyle: "short",
  });
export const clean = (v: string) =>
  v.trim().replaceAll("ي", "ی").replaceAll("ك", "ک");
export const digits = (v: string) =>
  v.replace(/[۰-۹]/g, (x) => String(x.charCodeAt(0) - 1776));
export const users = [
  "مهمان",
  "خریدار",
  "فروشندهٔ خورشید",
  "فروشندهٔ نقشین",
  "مدیر",
  "فروشندهٔ تازه",
  "باغ پسته",
  "نقش ترنج",
  "کندو",
  "دست‌بافت شمال",
];
export const shops = [
  {
    name: "خانه خورشید",
    city: "رشت",
    bio: "من مهتابم. با میوه‌های فصل و دستورهای قدیمی مادربزرگم، در آشپزخانهٔ کوچکم مربا و شیرینی درست می‌کنم.",
    pic: 4,
    shipping: 30000,
    status: 1,
  },
  {
    name: "کارگاه نقشین",
    city: "لالجین",
    bio: "من نیلوفرم. در کارگاه خانوادگی‌مان از خاک و الیاف طبیعی، ظرف و وسایل خانه می‌سازیم.",
    pic: 1,
    shipping: 40000,
    status: 1,
  },
  { name: "", city: "", bio: "", pic: 7, shipping: 30000, status: 0 },
];
shops.push(
  {
    name: "باغ پسته",
    city: "کرمان",
    bio: "از باغ خانوادگی ما تا سفرهٔ شما، پسته و شیرینی‌های کرمانی را تازه بسته‌بندی می‌کنیم.",
    pic: 6,
    shipping: 45000,
    status: 1,
  },
  {
    name: "نقش ترنج",
    city: "اصفهان",
    bio: "نقاشی روی سفال و چاپ دستی پارچه، با الهام از نقش‌های کاشی‌کاری اصفهان.",
    pic: 5,
    shipping: 35000,
    status: 1,
  },
  {
    name: "کندو",
    city: "اردبیل",
    bio: "من زهرا هستم و با خانواده‌ام عسل دامنه‌های سبلان و دمنوش‌های گیاهی تهیه می‌کنم.",
    pic: 0,
    shipping: 50000,
    status: 1,
  },
  {
    name: "دست‌بافت شمال",
    city: "ماسوله",
    bio: "بافتنی‌ها، حصیر و ظروف چوبی را در کارگاه کوچکمان می‌سازیم.",
    pic: 3,
    shipping: 38000,
    status: 1,
  },
);
export const owners = [2, 3, 5, 6, 7, 8, 9];
const products = [
  "عسل طبیعی چندگیاه کوهستان",
  "ماگ سفالی دست‌ساز فیروزه‌ای",
  "کلمپه خرمایی خانگی",
  "کیف حصیری دست‌بافت",
  "مربای آلبالوی خانگی",
  "رومیزی قلمکار طرح گل",
  "پسته اکبری بوداده",
  "گلدان سفالی طرح شقایق",
  "دمنوش غنچه گل محمدی",
  "کاسه چوبی گردو",
  "جعبه هدیه طعم ایران",
  "شال بافتنی آجری",
].map((name, i) => ({
  name,
  pic: i,
  shop: [0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1][i],
  cat: [0, 1, 2, 3, 0, 5, 4, 1, 6, 7, 8, 5][i],
  price: [100, 300, 185, 420, 145, 380, 470, 280, 95, 320, 650, 395][i] * 1000,
  stock: 10,
  live: true,
  hidden: false,
  detail: [
    "۵۰۰ گرم | عسل چندگیاه | دور از رطوبت و نور | حاوی گرده",
    "۲۵۰ میلی‌لیتر | سفال لعاب‌دار | نقاشی دستی",
    "۴۰۰ گرم | آرد، خرما، گردو و کره | حاوی گلوتن و لبنیات و مغزها | جای خشک و خنک",
    "۳۰ در ۲۵ سانتی‌متر | الیاف طبیعی | بافت دستی",
    "۳۵۰ گرم | آلبالو و شکر | پس از باز شدن در یخچال",
    "۱۰۰ در ۱۰۰ سانتی‌متر | پنبه | چاپ دستی",
    "۳۰۰ گرم | پسته و نمک | حاوی مغزها | جای خشک",
    "ارتفاع ۲۰ سانتی‌متر | سفال | نقاشی دستی",
    "۵۰ گرم | گل محمدی | دور از نور",
    "قطر ۲۰ سانتی‌متر | چوب گردو | خراطی دستی",
    "۶۰۰ گرم | خشکبار، عسل و برگه | حاوی مغزها | جای خنک",
    "طول ۱۵۰ سانتی‌متر | پشم | بافت دستی",
  ][i],
}));
const variants: [number, number, string, string, number, number][] = [
  [6, 3, "پسته اکبری کم‌نمک", "۵۰۰ گرم", 680, 7],
  [2, 3, "کلمپه گردویی کرمان", "۶۰۰ گرم", 260, 11],
  [10, 3, "بسته هدیه خشکبار کرمان", "۹۰۰ گرم", 870, 4],
  [1, 4, "جفت ماگ سفالی نقش ترنج", "۲ عدد ۲۵۰ میلی‌لیتری", 540, 3],
  [5, 4, "سفره قلمکار اصفهان", "۱۵۰ در ۱۵۰ سانتی‌متر", 590, 6],
  [7, 4, "گلدان گل سرخ دست‌ساز", "ارتفاع ۲۸ سانتی‌متر", 410, 2],
  [0, 5, "عسل دامنه سبلان", "یک کیلوگرم", 390, 8],
  [8, 5, "غنچه گل محمدی خشک", "۱۰۰ گرم", 170, 16],
  [4, 5, "مربای آلبالوی باغی", "۵۰۰ گرم", 220, 5],
  [3, 6, "سبد خرید حصیری بزرگ", "۴۰ در ۳۵ سانتی‌متر", 530, 9],
  [9, 6, "ست سه‌تایی کاسه گردو", "قطر ۱۲، ۱۸ و ۲۴ سانتی‌متر", 790, 3],
  [11, 6, "شال گردن پشمی ماسوله", "طول ۱۸۰ سانتی‌متر", 495, 5],
  [2, 0, "کلمپه خانگی پذیرایی", "یک کیلوگرم", 395, 8],
  [0, 0, "عسل چندگیاه شیشه کوچک", "۲۵۰ گرم", 65, 15],
  [4, 0, "مربای آلبالو بسته صبحانه", "۲۰۰ گرم", 89, 0],
  [8, 0, "دمنوش گل محمدی بسته خانوادگی", "۲۰۰ گرم", 340, 7],
];
for (const [pic, shop, name, size, price, stock] of variants) {
  const base = products[pic];
  products.push({
    ...base,
    shop,
    name,
    stock,
    price: price * 1000,
    detail: [size, ...base.detail.split(" | ").slice(1)].join(" | "),
  });
}
export type Order = {
  buyerId?: number;
  events?: number[];
  id: string;
  buy: string;
  shop: number;
  lines: { id: number; name: string; qty: number; price: number }[];
  address: string;
  ship: number;
  total: number;
  rate: number;
  fee: number;
  status: number;
  track: string;
  time: number;
};
const ago = (days: number) => Date.now() - days * 86400000;
const history: Order[] = [4, 6, 5, 8, 1, 2].map((id, i) => {
  const { shop, name, price } = products[id],
    buy = String(810026 - i),
    status = [1, 2, 2, 3, 3, 3][i];
  return {
    id: buy + "-" + (shop + 1),
    buy,
    shop,
    lines: [{ id, name, price, qty: 1 }],
    address: "تهران، خیابان نمونه، پلاک ۱۰",
    ship: shops[shop].shipping,
    total: price,
    fee: Math.floor(price * 0.05),
    rate: 5,
    status,
    time: ago(2 + i * 3),
    track: status >= 2 ? String(98501230 + i) : "",
  };
});
const initial = {
  version: 2,
  products,
  shops,
  rate: 5,
  cart: {} as Record<number, number>,
  likes: [3, 6, 8, 16, 19, 23],
  blocked: [] as number[],
  balance: 600000,
  orders: history,
  wallet: history
    .slice(3)
    .map((o) => ({ buy: o.buy, amount: o.total + o.ship, time: o.time })),
  addresses: [
    "تهران، تهران، خیابان نمونه، پلاک ۱۰، ۱۲۳۴۵۶۷۸۹۰",
    "البرز، کرج، خیابان نمونه، پلاک ۲۳، ۳۱۲۳۴۵۶۷۸۹",
  ],
  name: "سارا احمدی",
  mobile: "09120000000",
  reviews: [
    ...[
      "عطر عسل خیلی خوب بود.",
      "برای هدیه خریدم، بسته‌بندی محکمی داشت.",
      "شیرینی‌اش کم و خرمایش تازه بود.",
      "سبک است و دسته‌ها محکم بافته شده‌اند.",
      "تکه‌های آلبالو درشت بود.",
      "رنگ‌ها به عکس نزدیک بود.",
      "تازه و ترد بود.",
      "برای روی میز کوچک عالی است.",
      "عطر گل بعد از دم کشیدن هم می‌ماند.",
      "سطح چوب صاف و خوش‌ساخت است.",
      "هدیه به‌موقع رسید.",
      "بافت نرم و گرمی دارد.",
    ].map((text, id) => ({
      id,
      text,
      order: "example-" + id,
      stars: id % 3 ? 5 : 4,
    })),
    {
      id: 1,
      order: "sample",
      text: "نقش روی ماگ از نزدیک خیلی ظریف است.",
      stars: 5,
    },
  ],
  claims: [] as {
    order: string;
    reason: string;
    status: number;
    reply: string;
  }[],
  messages: [
    {
      from: 1,
      to: 2,
      text: "مربا را چه روزی ارسال می‌کنید؟",
      time: ago(2),
      subject: "مربای آلبالوی خانگی",
      read: true,
    },
    {
      from: 2,
      to: 1,
      text: "فردا صبح تحویل پست می‌دهیم.",
      time: ago(1),
      subject: "مربای آلبالوی خانگی",
      read: false,
    },
    {
      from: 1,
      to: 2,
      text: "بسته یک کیلویی هم دارید؟",
      time: ago(0.5),
      subject: "کلمپه خانگی پذیرایی",
      read: false,
    },
    {
      from: 1,
      to: 3,
      text: "ممنون، ماگ سالم رسید.",
      time: ago(6),
      subject: "ماگ سفالی دست‌ساز فیروزه‌ای",
      read: true,
    },
    {
      from: 4,
      to: 1,
      text: "برای پیگیری مرسوله، کد رهگیری را در جزئیات سفارش ببینید.",
      time: ago(4),
      subject: "پیگیری سفارش",
      read: true,
    },
  ] as {
    image?: string;
    from: number;
    to: number;
    text: string;
    time: number;
    subject: string;
    read: boolean;
  }[],
};
const extras = {
  specs: {} as Record<number, Record<string, string>>,
  campaignFor: {} as Record<number, number>,
  paused: [] as number[],
  following: [] as number[],
  saved: [] as number[],
  recent: [] as number[],
  photos: {} as Record<number, string[]>,
  covers: {} as Record<number, string>,
  portraits: {} as Record<number, string>,
  picks: {} as Record<number, number[]>,
  video: {} as Record<number, string>,
  offers: {} as Record<number, number>,
  campaigns: [
    "صبحانه محلی",
    "از دل کارگاه",
    "هدیه ایرانی",
    "عطر گل",
    "آجیل و خشکبار",
  ],
  banner: "",
  headline: "از دل خانه، به خانه‌ی شما",
  notices: [] as { user: number; text: string; url: string; read: boolean }[],
  questions: [] as { id: number; text: string; answer: string }[],
  responses: {} as Record<string, string>,
  helpful: [] as string[],
  hiddenReviews: [] as string[],
  reviewPhotos: {} as Record<string, string>,
  reports: [] as string[],
  drafts: {} as Record<number, Record<string, string>>,
  categories: [...cats],
};
export type Data = typeof initial & typeof extras;
export const departments = [
  "خوراکی‌های خانگی",
  "محصولات محلی",
  "صنایع دستی",
  "پوشاک و بافتنی",
  "خانه و آشپزخانه",
  "هدیه و سوغات",
  "محصولات طبیعی",
];
const additions = [
  "مربای هویج",
  "باقلوای پسته",
  "نان کنجدی",
  "خیارشور خانگی",
  "مغز گردو",
  "زعفران سرگل",
  "برگه زردآلو",
  "گل محمدی خشک",
  "گلاب کاشان",
  "زرشک پفکی",
  "بشقاب میناکاری",
  "دیگ مسی",
  "سینی حصیری",
  "قاشق چوبی",
  "قوری فیروزه‌ای",
  "کلاه بافتنی",
  "کوسن قلمکار",
  "کیف چرم",
  "هدیه خرما و آجیل",
  "جعبه شیرینی",
  "شیرینی خرمایی",
];
const places = [
  "یزد",
  "تبریز",
  "قزوین",
  "همدان",
  "تویسرکان",
  "قائن",
  "مراغه",
  "کاشان",
  "بیرجند",
  "زنجان",
  "بابل",
  "شیراز",
  "سنندج",
  "کرج",
];
const names = [
  "ترنج",
  "شیرین‌کام",
  "تنور",
  "خوشه",
  "گردوبن",
  "نگین",
  "باغستان",
  "گلستان",
  "یاقوت",
  "مسینه",
  "بافت",
  "بهار",
  "چوبین",
  "ماه‌دخت",
];
const regions = [
  "یزد",
  "آذربایجان شرقی",
  "قزوین",
  "همدان",
  "همدان",
  "خراسان جنوبی",
  "آذربایجان شرقی",
  "اصفهان",
  "خراسان جنوبی",
  "زنجان",
  "مازندران",
  "فارس",
  "کردستان",
  "البرز",
];
export const province = (i: number) =>
  ["گیلان", "همدان", "", "کرمان", "اصفهان", "اردبیل", "گیلان", ...regions][i];
export const dept = (c: number) =>
  [
    1, 2, 0, 2, 1, 3, 6, 4, 5, 0, 0, 0, 0, 1, 1, 1, 6, 6, 1, 2, 4, 2, 4, 4, 3,
    4, 2, 5, 5, 0,
  ][c];
export const art = (c: number) =>
  [0, 1, 2, 3, 4, 5, 6, 7, 8][c] ?? [2, 4, 1, 5, 7, 8, 6][dept(c)] ?? 8;
const newOwners = places.map((_, i) => 10 + i);
owners.push(...newOwners);
users.push(
  ...names,
  ...Array.from({ length: 77 }, (_, i) => "خریدار " + num(i + 2)),
);
cats.push(...additions);
function expand(d: Data) {
  Object.assign(d, structuredClone(extras));
  d.categories = [...cats];
  d.shops.push(
    ...places.map((city, i) => ({
      name: names[i] + " " + city,
      city,
      bio:
        "در " +
        city +
        "، " +
        additions[i] +
        " و دیگر محصولات کارگاه " +
        names[i] +
        " را برای شما آماده می‌کنیم.",
      pic: i + 24,
      shipping: i % 5 ? 35000 : 0,
      status: 1,
    })),
  );
  const start = d.products.length;
  for (let i = 0; i < 72; i++) {
    const index = i % 21,
      cat = 9 + index,
      shop = 7 + (index % 14),
      kind = dept(cat),
      food = [0, 1, 5, 6].includes(kind),
      pack = 1 + Math.floor(i / 21);
    const size = food
      ? (index === 5 ? pack : pack * 125) + " گرم"
      : pack + " عدد";
    const detail =
      size.replace(/\d+/, (n) => num(+n)) +
      " | " +
      [
        "هویج و شکر",
        "پسته، آرد و کره",
        "آرد و کنجد",
        "خیار و نمک",
        "گردو",
        "زعفران",
        "زردآلو",
        "گل محمدی",
        "گلاب",
        "زرشک",
        "سرامیک",
        "مس",
        "حصیر",
        "چوب گردو",
        "سفال",
        "پشم",
        "پنبه",
        "چرم",
        "خرما و مغزها",
        "آرد و مغزها",
        "خرما و آرد",
      ][index] +
      (food
        ? " | " + ([0, 3].includes(index) ? "در یخچال" : "جای خشک و خنک")
        : " | ساخت دست");
    d.products.push({
      shop,
      pic: index === 20 ? 2 : 24 + index,
      name:
        additions[index] +
        " " +
        places[shop - 7] +
        " · " +
        detail.split(" |")[0],
      cat,
      detail,
      stock: i % 17 ? 3 + (i % 15) : 2,
      price: (85 + index * 14) * pack * 1000,
      live: true,
      hidden: false,
    });
  }
  for (const [i, p] of d.products.entries())
    if (i >= 2 && i % 3 === 2 && p.live)
      d.offers[i] = [10, 15, 20, 25, 30][i % 5];
  for (let i = 0; i < 194; i++) {
    const id = i % 4 === 0 ? [0, 2, 4, 8][(i % 5) % 4] : start + (i % 72),
      p = d.products[id],
      shop = p.shop,
      buy = String(700000 + i),
      time = ago(1 + ((i * 7) % 90)),
      status = i % 8 < 5 ? 3 : i % 3;
    d.orders.push({
      buyerId: 24 + (i % 77),
      shop,
      buy,
      id: buy + "-" + (shop + 1),
      time,
      status,
      rate: 5,
      fee: Math.floor(p.price * 0.05),
      ship: d.shops[shop].shipping,
      total: p.price,
      address: "نشانی نمونه در " + places[i % 14],
      track: status > 1 ? String(100001 + i) : "",
      lines: [{ id, name: p.name, price: p.price, qty: 1 }],
    });
  }
  for (let i = 0; i < 387; i++)
    d.reviews.push({
      order: "mock-" + i,
      id: i % 100,
      text: [
        "با دقت بسته‌بندی شده بود.",
        "کیفیت ساخت خوب بود.",
        "اندازه مطابق توضیحات بود.",
        "برای هدیه انتخاب کردم و راضی بودم.",
        "ارسال کمی طول کشید.",
        "رنگ و ظاهر مطابق عکس بود.",
      ][i % 6],
      stars: i % 9 === 1 ? 3 : i % 3 ? 5 : 4,
    });
  for (let i = 0; i < 26; i++)
    d.messages.push({
      from: 24 + i,
      to: 2,
      text: "سلام، زمان آماده‌سازی این محصول چقدر است؟",
      time: ago(i + 1),
      subject: d.products[[0, 2, 4, 8][i % 4]].name,
      read: i > 2,
    });
  d.notices = d.orders.slice(0, 50).map((o) => ({
    user: o.shop === 0 ? 2 : 4,
    text: "سفارش " + o.id + " · " + stages[o.status],
    url: (o.shop === 0 ? "/seller" : "/admin") + "?tab=orders&order=" + o.id,
    read: true,
  }));
  d.version = 3;
  return d;
}
export const seed = expand({ ...initial, ...extras });
export function attributes(cat: number) {
  const group = dept(cat);
  return group === 5
    ? ["مناسبت", "بسته‌بندی", "وزن"]
    : group === 3
      ? ["جنس", "رنگ", "اندازه"]
      : [2, 4].includes(group)
        ? ["جنس", "ابعاد", "رنگ", "روش ساخت"]
        : [
            "وزن",
            "ترکیبات",
            "نگهداری",
            "حساسیت‌زا",
            "تاریخ تولید",
            "ماندگاری",
            "بسته‌بندی",
          ];
}
export function details(d: Data, i: number) {
  const p = d.products[i],
    v = p.detail.split(" | "),
    keys = attributes(p.cat);
  const a: Record<string, string> = {};
  if (v.length > 1) {
    if (keys[0] === "وزن") {
      a["وزن"] = v[0];
      a["ترکیبات"] = v[1];
      const storage = v.find((x) => /یخچال|نور|خنک|خشک/.test(x));
      if (storage) a["نگهداری"] = storage;
    } else if (keys[0] === "جنس") {
      a["جنس"] = v[1];
      a[keys[1] === "رنگ" ? "اندازه" : "ابعاد"] = v[0];
    } else a["وزن"] = v[0];
  }
  return { ...a, ...d.specs[i] };
}
export function discount(d: Data, i: number) {
  return d.paused.includes(d.campaignFor[i] ?? i % 5) ? 0 : d.offers[i] || 0;
}
export function price(d: Data, i: number) {
  return Math.round((d.products[i].price * (100 - discount(d, i))) / 100);
}
export const photo = (d: Data, i: number) =>
  d.photos[i]?.[0] || "/" + d.products[i].pic + ".webp";
export const ledger = (d: Data) => [
  ...d.wallet,
  ...d.orders
    .filter((o) => o.buyerId)
    .slice(0, 147)
    .map((o) => ({ buy: o.buy, time: o.time, amount: o.total + o.ship })),
];
export function notify(d: Data, user: number, text: string, url: string) {
  d.notices.unshift({ user, text, url, read: false });
}

export const active = (d: Data, s: number) =>
  d.shops[s]?.status === 1 && !d.blocked.includes(owners[s]);
export const visible = (d: Data, id: number) => {
  const p = d.products[id];
  return p?.live && !p.hidden && active(d, p.shop);
};
export function groups(d: Data) {
  return d.shops.flatMap((s, shop) => {
    const lines = Object.keys(d.cart)
      .map(Number)
      .filter((i) => d.products[i].shop === shop)
      .map((id) => ({
        id,
        name: d.products[id].name,
        price: price(d, id),
        qty: d.cart[id],
      }));
    if (!lines.length) return [];
    const total = lines.reduce((a, l) => a + l.qty * l.price, 0);
    return [
      {
        shop,
        lines,
        total,
        ship: s.shipping,
        rate: d.rate,
        fee: Math.floor((total * d.rate) / 100),
      },
    ];
  });
}
export const cost = (d: Data) =>
  groups(d).reduce((a, g) => a + g.total + g.ship, 0);
export function pay(
  d: Data,
  quote: string,
  buy: string,
  wallet: boolean,
  address: string,
) {
  if (d.orders.some((o) => o.buy === buy)) return;
  const items = groups(d);
  if (
    !items.length ||
    JSON.stringify(items) !== quote ||
    items.some((g) =>
      g.lines.some((l) => !visible(d, l.id) || l.qty > d.products[l.id].stock),
    )
  )
    throw Error("سبد تغییر کرده، دوباره بررسی کن");
  if (!d.addresses.includes(address)) throw Error("نشانی را کامل کن");
  const time = Date.now(),
    amount = cost(d);
  if (wallet) {
    if (d.balance < amount) throw Error("موجودی کیف پول کافی نیست");
    d.balance -= amount;
    d.wallet.unshift({ buy, amount, time });
  }
  for (const g of items) {
    for (const l of g.lines) {
      d.products[l.id].stock -= l.qty;
      if (d.products[l.id].stock <= 3)
        notify(
          d,
          owners[g.shop],
          "موجودی محدود " + l.name,
          "/seller?tab=products",
        );
    }
    notify(d, owners[g.shop], "سفارش جدید " + buy, "/seller?tab=orders");

    d.orders.unshift({
      ...g,
      id: buy + "-" + (g.shop + 1),
      buy,
      time,
      address,
      events: [time],
      status: 0,
      track: "",
    });
  }
  d.cart = {};
}
const database = () =>
  openDB("azkhane", 1, {
    upgrade(db) {
      db.createObjectStore("market");
    },
  });
export async function persist(user: number, change?: (d: Data) => void) {
  const db = await database();
  try {
    const tx = db.transaction("market", "readwrite");
    const d: Data = (await tx.store.get("data")) ?? structuredClone(seed);
    // Append catalog additions without changing existing product IDs or carts.
    if (!d.version) {
      d.shops.push(...seed.shops.slice(3, 7));
      d.products.push(...seed.products.slice(12, 28));
      d.orders.push(...seed.orders.slice(0, 6));
      d.reviews.push(
        ...seed.reviews.slice(0, 13).filter((r) => r.order !== "sample"),
      );
      d.messages.push(...seed.messages.slice(0, 5));
      d.wallet.push(...seed.wallet);
      d.version = 2;
      await tx.store.put(d, "data");
    }
    if (d.version === 2) {
      expand(d);
      await tx.store.put(d, "data");
    }
    d.specs ??= {};
    d.campaignFor ??= {};
    d.paused ??= [];
    if (change) {
      if (d.blocked.includes(user)) throw Error("به این بخش دسترسی نداری");
      change(d);
      await tx.store.put(d, "data");
    }
    await tx.done;
    return d;
  } finally {
    db.close();
  }
}
