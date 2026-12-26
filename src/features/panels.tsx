import { attributes, details, clean, digits } from "../data";
import {
  ImagePlus,
  Search,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Video,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  num,
  money,
  date,
  price,
  photo,
  ledger,
  active,
  owners,
  users,
  visible,
  notify,
} from "../data";
import { Model, ShopTiles, Cards, Art, Blank } from "./store";
import { ResponsiveContainer, AreaChart, Area, XAxis, Tooltip } from "recharts";
export async function compress(file: File) {
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
    file.size > 8 * 1024 * 1024
  )
    throw Error("تصویر PNG، JPEG یا WebP تا ۸ مگابایت انتخاب کن");
  const img = await createImageBitmap(file);
  const canvas = document.createElement("canvas"),
    ratio = Math.min(1, 1280 / Math.max(img.width, img.height));
  canvas.width = img.width * ratio;
  canvas.height = img.height * ratio;
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  return canvas.toDataURL("image/webp", 0.84);
}
export function Upload({
  label,
  images,
  save,
  max = 1,
}: {
  label: string;
  images: string[];
  save: (paths: string[]) => void;
  max?: number;
}) {
  const [error, set] = useState(""),
    [busy, wait] = useState(false);
  return (
    <div className="upload">
      <label className="file-picker">
        <ImagePlus size={20} aria-hidden="true" />
        {label}
        <input
          type="file"
          accept="image/png,image/webp,image/jpeg"
          multiple={max > 1}
          disabled={busy}
          onChange={async (e) => {
            const files = Array.from(e.target.files || []);
            e.target.value = "";
            if (!files.length) return;
            wait(true);
            set("");
            try {
              if (max > 1 && images.length + files.length > max)
                throw Error("حداکثر " + num(max) + " تصویر");
              const paths = await Promise.all(files.map(compress));
              save(max === 1 ? paths : [...images, ...paths]);
            } catch (e) {
              set(e instanceof Error ? e.message : "تصویر خوانده نشد");
            } finally {
              wait(false);
            }
          }}
        />
      </label>
      {busy && "در حال آماده‌سازی"}
      {error && <em role="alert">{error}</em>}
      <div className="row">
        {images.map((src, i) => (
          <div key={i}>
            <img src={src} className="thumb" alt={label} />
            {max > 1 && (
              <button
                type="button"
                onClick={() => save([src, ...images.filter((_, k) => k !== i)])}
              >
                {i ? "انتخاب اصلی" : "اصلی"}
              </button>
            )}
            {i > 0 && (
              <button
                type="button"
                onClick={() => {
                  const a = images.slice();
                  a.splice(i, 1);
                  a.splice(i - 1, 0, src);
                  save(a);
                }}
              >
                جلوتر
              </button>
            )}
            <button
              type="button"
              onClick={() => save(images.filter((_, k) => k !== i))}
            >
              حذف
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
export function Studio({ m, shop }: { m: Model; shop: number }) {
  const { d } = m;
  return (
    <div className="box">
      <div className="pair">
        {(["portraits", "covers"] as const).map((k, i) => (
          <Upload
            key={k}
            label={i ? "کاور غرفه" : "تصویر غرفه"}
            images={[d[k][shop]].filter(Boolean)}
            save={(pics) =>
              m.update((x) => {
                x[k][shop] = pics[0];
              })
            }
          />
        ))}
      </div>
      <h3>محصولات منتخب</h3>
      <div className="row">
        {d.products.map(
          (p, i) =>
            p.shop === shop && (
              <label key={i}>
                <input
                  type="checkbox"
                  checked={d.picks[shop]?.includes(i) || false}
                  onChange={() =>
                    m.update((x) => {
                      const a = x.picks[shop] || [];
                      x.picks[shop] = a.includes(i)
                        ? a.filter((v) => v !== i)
                        : [...a, i];
                    })
                  }
                />{" "}
                {p.name}
              </label>
            ),
        )}
      </div>
    </div>
  );
}
export function Editor({
  m,
  shop,
  id,
}: {
  m: Model;
  shop: number;
  id: number;
}) {
  const { d } = m,
    p = d.products[id],
    draft = id < 0 ? d.drafts[shop] : undefined;
  const [step, move] = useState(0),
    [pics, save] = useState<string[]>(
      d.photos[id] || JSON.parse(draft?.media || "[]"),
    ),
    [attrs, change] = useState<Record<string, string>>(
      p ? details(d, id) : JSON.parse(draft?.attrs || "{}"),
    ),
    [video, clip] = useState(d.video[id] || draft?.video || "");
  const { register, watch, getValues } = useForm({
    defaultValues: {
      name: p?.name || "",
      cat: p?.cat || 0,
      pic: p?.pic || 0,
      detail: p?.detail || "",
      price: p?.price || 0,
      stock: p?.stock || 0,
      days: (p as { days?: number })?.days || 2,
      ...draft,
    },
  });
  if (id >= 0 && p?.shop !== shop) return null;
  const v = watch(),
    steps = [
      "اطلاعات اصلی",
      "تصاویر و ویدئو",
      "مشخصات",
      "قیمت و موجودی",
      "آماده‌سازی",
      "پیش‌نمایش",
    ];
  function next() {
    const f = getValues();
    if (step === 0 && !f.name.trim()) return m.say("نام را وارد کن");
    if (step === 2 && !f.detail.trim()) return m.say("مشخصات را کامل کن");
    if (
      step === 3 &&
      !z
        .object({
          price: z.coerce.number().int().positive(),
          stock: z.coerce.number().int().nonnegative(),
        })
        .safeParse(f).success
    )
      return m.say("قیمت و موجودی معتبر وارد کن");
    if (step < 5) return move(step + 1);
    m.update(
      (x) => {
        const i = id < 0 ? x.products.length : id;
        const value = {
          name: f.name.trim(),
          shop,
          cat: +f.cat,
          pic: +f.pic,
          detail: f.detail,
          stock: +f.stock,
          price: +f.price,
          days: +f.days,
        };
        if (id < 0) {
          x.products.push({ ...value, hidden: false, live: true });
          delete x.drafts[shop];
        } else Object.assign(x.products[i], value);
        x.specs[i] = Object.fromEntries(
          attributes(+f.cat)
            .filter((k) => attrs[k]?.trim())
            .map((k) => [k, attrs[k].trim()]),
        );
        x.photos[i] = pics;
        x.video[i] = video;
      },
      "ذخیره شد",
      "/seller?tab=products",
    );
  }
  return (
    <form
      className="box stack"
      onSubmit={(e) => {
        e.preventDefault();
        next();
      }}
    >
      <h3>
        {num(step + 1)} از ۶ · {steps[step]}
      </h3>
      <progress max={6} value={step + 1} />
      {step === 0 && (
        <>
          <input {...register("name")} placeholder="نام محصول" />
          <select {...register("cat")}>
            {d.categories.map((c, i) => (
              <option key={i} value={i}>
                {c}
              </option>
            ))}
          </select>
        </>
      )}
      {step === 1 && (
        <>
          <Upload max={6} label="تصاویر محصول" images={pics} save={save} />
          <label>
            یا عکس نمونه
            <select {...register("pic")}>
              {d.products.slice(0, 12).map((p, i) => (
                <option value={i} key={i}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label className="file-picker">
            <Video size={20} aria-hidden="true" />
            ویدئوی MP4 تا ۵ مگابایت
            <input
              type="file"
              accept="video/mp4"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                if (file.size > 5242880 || file.type !== "video/mp4")
                  return m.say("فایل ویدئو معتبر نیست");
                const reader = new FileReader();
                reader.onload = () => clip(String(reader.result));
                reader.readAsDataURL(file);
              }}
            />
          </label>
          {video && (
            <button type="button" onClick={() => clip("")}>
              حذف ویدئو
            </button>
          )}
        </>
      )}
      {step === 2 && (
        <>
          <label>
            {[
              0, 2, 4, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 27, 28, 29,
            ].includes(+v.cat)
              ? "وزن، مواد اولیه، حساسیت‌ها، تاریخ تولید، ماندگاری، نگهداری و بسته‌بندی"
              : "ابعاد، جنس، رنگ و روش ساخت"}
          </label>
          <textarea rows={5} {...register("detail")} />
          {attributes(+v.cat).map((k) => (
            <label key={k}>
              {k}
              <input
                value={attrs[k] || ""}
                onChange={(e) => change({ ...attrs, [k]: e.target.value })}
              />
            </label>
          ))}
        </>
      )}
      {step === 3 && (
        <>
          <label>
            قیمت به تومان
            <input type="number" min={1} {...register("price")} />
          </label>
          <label>
            موجودی
            <input type="number" min={0} {...register("stock")} />
          </label>
        </>
      )}
      {step === 4 && (
        <label>
          زمان آماده‌سازی به روز
          <input type="number" min="1" required {...register("days")} />
        </label>
      )}
      {step === 5 && (
        <>
          <img
            className="avatar"
            alt=""
            src={pics[0] || "/" + v.pic + ".webp"}
          />
          <h3>{v.name}</h3>
          {v.detail} · {money(+v.price)} · {num(+v.stock)} عدد
        </>
      )}
      <div className="row">
        {step > 0 && (
          <button type="button" onClick={() => move(step - 1)}>
            قبلی
          </button>
        )}
        <button className="btn">
          {step === 5 ? (id < 0 ? "انتشار محصول" : "ذخیره") : "ادامه"}
        </button>
        {id < 0 && (
          <button
            type="button"
            onClick={() =>
              m.update((x) => {
                x.drafts[shop] = JSON.parse(
                  JSON.stringify({
                    ...v,
                    attrs: JSON.stringify(attrs),
                    media: JSON.stringify(pics),
                    video,
                  }),
                );
              }, "پیش‌نویس ذخیره شد")
            }
          >
            ذخیره پیش‌نویس
          </button>
        )}
      </div>
    </form>
  );
}
export function Inventory({ m, shop }: { m: Model; shop: number }) {
  const [q, set] = useState(""),
    [mode, filter] = useState(""),
    [sort, order] = useState(false);
  return (
    <>
      <div className="row">
        <a className="btn" href="/seller?tab=products&edit=-1">
          افزودن محصول
        </a>
        <input
          placeholder="جست‌وجوی کالا"
          onChange={(e) => set(e.target.value)}
        />
        <select onChange={(e) => filter(e.target.value)}>
          <option value="">همه</option>
          <option value="live">فعال</option>
          <option value="arch">بایگانی</option>
          <option value="low">کم‌موجود</option>
        </select>
        <button onClick={() => order(!sort)}>ترتیب قیمت</button>
      </div>
      {m.d.products
        .map((p, i) => ({ ...p, i }))
        .filter(
          (p) =>
            p.shop === shop &&
            p.name.includes(q) &&
            (!mode ||
              (mode === "low" ? p.stock < 4 : p.live === (mode === "live"))),
        )
        .sort((a, b) => (sort ? a.price - b.price : b.price - a.price))
        .map(({ i, name, price, stock, live }) => (
          <form
            key={i}
            className="inventory"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              m.update(
                (x) =>
                  Object.assign(x.products[i], {
                    stock: Number(f.get("stock")),
                    price: Number(f.get("price")),
                  }),
                "ذخیره شد",
              );
            }}
          >
            <img className="thumb" src={photo(m.d, i)} alt="" />
            <a href={"/products/" + i}>{name}</a>
            <label>
              قیمت
              <input
                required
                name="price"
                type="number"
                min={1}
                defaultValue={price}
              />
            </label>
            <label>
              موجودی
              <input
                required
                name="stock"
                type="number"
                min={0}
                defaultValue={stock}
              />
              {stock < 4 && <em>محدود</em>}
            </label>
            <button>ذخیره</button>
            <a href={"/seller?tab=products&edit=" + i}>ویرایش</a>
            <button
              type="button"
              onClick={() => {
                if (!live || confirm("محصول بایگانی شود؟"))
                  m.update((x) => {
                    x.products[i].live = !live;
                  });
              }}
            >
              {live ? "بایگانی" : "انتشار"}
            </button>
          </form>
        ))}
    </>
  );
}
export function Dashboard({ m }: { m: Model }) {
  const { d, user } = m,
    [days, set] = useState(30),
    admin = user === 4,
    buyer = user === 1,
    shop = owners.indexOf(user),
    list = d.orders.filter(
      (o) => admin || (buyer ? !o.buyerId : o.shop === shop),
    ),
    now = Date.now(),
    day = 86400000;
  const sales = (done: boolean) =>
    list
      .filter((o) => (o.status === 3) === done)
      .reduce((a, o) => a + (admin ? o.fee : o.total - o.fee), 0);
  const chart = Array.from({ length: days }, (_, i) => {
    const a = list.filter(
      (o) => Math.floor((now - o.time) / day) === days - i - 1,
    );
    return {
      day: num(i + 1),
      فروش: a.reduce((v, o) => v + o.total, 0),
      سفارش: a.length,
      درآمد: a.reduce(
        (v, o) => v + (o.status === 3 ? (admin ? o.fee : o.total - o.fee) : 0),
        0,
      ),
    };
  });
  const sumPeriod = (start: number) =>
    list
      .filter(
        (o) =>
          now - o.time >= start * day && now - o.time < (start + days) * day,
      )
      .reduce((sum, o) => sum + o.total, 0);
  const ranks = new Map<number, number>(),
    cities = new Map<string, number>();
  list.forEach((o) => {
    const city = d.shops[o.shop].city;
    cities.set(city, (cities.get(city) || 0) + o.total);
    o.lines.forEach((l) => ranks.set(l.id, (ranks.get(l.id) || 0) + l.qty));
  });
  const total = list.reduce((v, o) => v + o.total, 0),
    stats = buyer
      ? {
          "کیف پول": money(d.balance),
          سفارش‌ها: num(list.length),
          علاقه‌مندی‌ها: num(d.likes.length),
        }
      : {
          "مجموع فروش": money(total),
          "درآمد قطعی": money(sales(true)),
          "در انتظار": money(sales(false)),
          سفارش‌ها: num(list.length),
          "فروش امروز": money(chart.at(-1)!.فروش),
          "میانگین سفارش": money(Math.round(total / (list.length || 1))),
          ...(admin
            ? {
                "غرفه فعال": num(d.shops.filter((_, i) => active(d, i)).length),
                خریداران: num(users.length - owners.length - 2),
                "شکایت باز": num(d.claims.filter((c) => c.status < 2).length),
                فروشندگان: num(owners.length),
              }
            : {
                "موجودی محدود": num(
                  d.products.filter((p) => p.shop === shop && p.stock <= 3)
                    .length,
                ),
              }),
        };
  return (
    <>
      <div className="stats">
        {Object.entries(stats).map(([k, v]) => (
          <div key={k}>
            <small>{k}</small>
            <b>{v}</b>
          </div>
        ))}
      </div>
      {!buyer && (
        <div className="box">
          <div className="between">
            <h3>روند فروش و درآمد</h3>
            <select value={days} onChange={(e) => set(+e.target.value)}>
              {[7, 30, 90].map((n) => (
                <option key={n} value={n}>
                  {num(n)} روز
                </option>
              ))}
            </select>
          </div>
          <p>
            فروش این دوره {money(sumPeriod(0))} · دوره قبل{" "}
            {money(sumPeriod(days))}
          </p>
          <div dir="ltr">
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={chart}>
                <XAxis dataKey="day" />
                <Tooltip />
                <Area dataKey="فروش" fill="#d2e7db" stroke="#214f40" />
                <Area dataKey="درآمد" stroke="#bf542e" fill="#f3ccb5" />
                <Area dataKey="سفارش" stroke="#287e78" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
      {!buyer && (
        <div className="pair">
          <div className="box">
            <h3>پرفروش‌ترین‌ها</h3>
            {[...ranks]
              .sort((a, b) => b[1] - a[1])
              .slice(0, 4)
              .map(([id, n]) => (
                <p key={id}>
                  {d.products[id].name} · {num(n)} عدد
                </p>
              ))}
          </div>
          <div className="box">
            {admin ? (
              <>
                <h3>فروش بر اساس شهر غرفه</h3>
                {[...cities]
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 4)
                  .map(([city, n]) => (
                    <p key={city}>
                      {city} · {money(n)}
                    </p>
                  ))}
              </>
            ) : (
              <>
                <h3>تازه‌ترین نظرات</h3>
                {d.reviews
                  .filter(
                    (r) =>
                      d.products[r.id]?.shop === shop &&
                      !d.hiddenReviews.includes(r.order),
                  )
                  .slice(-4)
                  .reverse()
                  .map((r) => (
                    <p key={r.order + r.id}>
                      {num(r.stars)} ★ {r.text}
                    </p>
                  ))}
              </>
            )}
          </div>
        </div>
      )}
      {user === 2 && (
        <div className="row">
          <a className="btn" href="/seller?tab=products&edit=-1">
            افزودن محصول
          </a>
          <a href="/shops/0">مشاهده غرفه من</a>
        </div>
      )}
      <h3>آخرین سفارش‌ها</h3>
      {list.slice(0, 4).map((o) => (
        <a
          className="box between"
          key={o.id}
          href={
            (buyer ? "/account" : admin ? "/admin" : "/seller") +
            "?tab=orders&order=" +
            o.id
          }
        >
          <span>
            {d.shops[o.shop].name} · {date(o.time)}
          </span>
          <b>{money(o.total)}</b>
        </a>
      ))}
    </>
  );
}
export function AdminTools({ m, tab }: { m: Model; tab: string }) {
  const { d, update } = m;
  if (tab === "campaigns")
    return (
      <>
        <h3>کمپین‌ها</h3>
        {d.campaigns.map((s, i) => (
          <form
            className="row"
            key={i}
            onSubmit={(e) => {
              e.preventDefault();
              const name = new FormData(e.currentTarget).get("name");
              update((x) => {
                x.campaigns[i] = String(name);
              }, "ذخیره شد");
            }}
          >
            <input required name="name" defaultValue={s} />
            <button
              type="button"
              onClick={() =>
                update((x) => {
                  x.paused = x.paused.includes(i)
                    ? x.paused.filter((n) => n !== i)
                    : [...x.paused, i];
                })
              }
            >
              {d.paused.includes(i) ? "فعال‌سازی" : "توقف کمپین"}
            </button>
            <button>ذخیره</button>
          </form>
        ))}
        <h3>تخفیف محصولات</h3>
        {d.products.map((p, i) => (
          <form
            className="row"
            key={i}
            onSubmit={(e) => {
              e.preventDefault();
              const campaign = Number(
                new FormData(e.currentTarget).get("campaign"),
              );
              const v = Number(new FormData(e.currentTarget).get("percent"));
              update((x) => {
                x.offers[i] = v;
                x.campaignFor[i] = campaign;
              }, "ذخیره شد");
            }}
          >
            {p.name}
            <input
              name="percent"
              min={0}
              max={90}
              type="number"
              defaultValue={d.offers[i] || 0}
            />
            <select
              name="campaign"
              aria-label="انتخاب کمپین"
              defaultValue={d.campaignFor[i] ?? i % 5}
            >
              {d.campaigns.map((title, k) => (
                <option key={k} value={k}>
                  {title}
                </option>
              ))}
            </select>
            <button>ذخیره درصد</button>
          </form>
        ))}
      </>
    );
  if (tab === "categories")
    return (
      <>
        {d.categories.map((c, i) => (
          <form
            className="row"
            key={i}
            onSubmit={(e) => {
              e.preventDefault();
              const name = String(new FormData(e.currentTarget).get("name"));
              update((x) => {
                x.categories[i] = name;
              }, "ذخیره شد");
            }}
          >
            <input name="name" required defaultValue={c} />
            <button>ذخیره</button>
          </form>
        ))}
      </>
    );
  if (tab === "settings")
    return (
      <>
        <Upload
          label="بنر صفحه اصلی"
          images={d.banner ? [d.banner] : []}
          save={(a) =>
            update((x) => {
              x.banner = a[0] || "";
            })
          }
        />
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            const v = String(new FormData(e.currentTarget).get("name"));
            update((x) => {
              x.headline = v;
            }, "ذخیره شد");
          }}
        >
          <input
            required
            maxLength={40}
            name="name"
            defaultValue={d.headline}
          />
          <button>ذخیره عنوان بنر</button>
        </form>
      </>
    );
  if (tab === "reports")
    return (
      <>
        {d.reports.map((r, i) => (
          <div key={i} className="box">
            {r}
            <button onClick={() => update((x) => x.reports.splice(i, 1))}>
              رسیدگی شد
            </button>
          </div>
        ))}
        {d.reviews.map((r) => (
          <div key={r.order + r.id} className="row">
            {d.products[r.id]?.name} · {r.text}
            <button
              onClick={() =>
                update((x) => {
                  x.hiddenReviews = x.hiddenReviews.includes(r.order)
                    ? x.hiddenReviews.filter((k) => k !== r.order)
                    : [...x.hiddenReviews, r.order];
                })
              }
            >
              {d.hiddenReviews.includes(r.order) ? "بازگردانی" : "مخفی کردن"}
            </button>
          </div>
        ))}
      </>
    );
  return (
    <>
      {ledger(d).map((w) => (
        <p key={w.buy}>
          {date(w.time)} · {w.buy} · {money(w.amount)}
        </p>
      ))}
    </>
  );
}

const normalizeSearch = (s: string) =>
  digits(clean(s))
    .replace(/[\u064B-\u065F\u200C\s]/g, "")
    .toLowerCase();
const collator = new Intl.Collator("fa", { numeric: true });
type DirectoryRow = {
  id: number;
  cells: (string | number)[];
  href?: string;
  action?: string;
  extra?: string;
};

export function Directory({
  m,
  tab,
  initial,
}: {
  m: Model;
  tab: string;
  initial: string;
}) {
  const { d, user } = m,
    admin = user === 4,
    customers = tab === "customers",
    booths = tab === "shops",
    accounts = tab === "users";
  const [query, search] = useState(initial),
    [page, go] = useState(0),
    [sort, setSort] = useState({ column: 1, desc: false });
  const title = customers
    ? "مشتریان من"
    : accounts
      ? "کاربران"
      : booths
        ? "غرفه‌ها"
        : admin
          ? "فروشندگان"
          : "غرفه‌داران";
  const columns = customers
    ? ["شناسه", "مشتری", "تعداد سفارش", "آخرین خرید"]
    : accounts
      ? ["شناسه", "نام کاربر", "نقش", "غرفه", "وضعیت حساب"]
      : booths
        ? ["شناسه", "نام غرفه", "غرفه‌دار", "شهر", "وضعیت غرفه"]
        : ["شناسه", "فروشنده", "غرفه", "شهر", ...(admin ? ["وضعیت حساب"] : [])];
  const rows: DirectoryRow[] = [];
  if (customers) {
    const orders = d.orders
      .filter((o) => o.shop === owners.indexOf(user))
      .sort((a, b) => b.time - a.time);
    for (const id of new Set(orders.map((o) => o.buyerId || 1))) {
      const purchases = orders.filter((o) => (o.buyerId || 1) === id);
      rows.push({
        id,
        cells: [
          id,
          id === 1 ? d.name : users[id],
          purchases.length,
          purchases[0].time,
        ],
        href: "/seller?tab=orders&order=" + encodeURIComponent(purchases[0].id),
        extra: purchases[0].id,
      });
    }
  } else if (admin || tab === "vendors") {
    users.forEach((name, id) => {
      const index = owners.indexOf(id),
        shop = d.shops[index];
      if (!id || (!accounts && !shop) || (!admin && !active(d, index))) return;
      const blocked = d.blocked.includes(id),
        status = blocked ? "معلق" : "فعال",
        booth = shop?.name || "—";
      const role = id === 4 ? "مدیر" : shop ? "فروشنده" : "خریدار";
      const cells = accounts
        ? [id, id === 1 ? d.name : name, role, booth, status]
        : booths
          ? [
              index + 1,
              booth,
              name,
              shop.city || "—",
              ["در انتظار تأیید", "فعال", "معلق"][shop.status],
            ]
          : [id, name, booth, shop.city || "—", ...(admin ? [status] : [])];
      rows.push({
        id,
        cells,
        extra: accounts ? [name, shop?.city].join(" ") : "",
        href: shop && active(d, index) ? "/shops/" + index : undefined,
        action:
          !admin || id === 4
            ? undefined
            : booths
              ? shop.status === 1
                ? "تعلیق"
                : "تأیید و فعال‌سازی"
              : blocked
                ? "فعال‌سازی"
                : "تعلیق",
      });
    });
  }
  function toggle(row: DirectoryRow) {
    if (
      !admin ||
      !row.action ||
      !confirm(row.action + " «" + row.cells[1] + "» را تأیید می‌کنی؟")
    )
      return;
    m.update((x) => {
      if (booths) {
        const shop = x.shops[owners.indexOf(row.id)];
        shop.status = shop.status === 1 ? 2 : 1;
      } else
        x.blocked = x.blocked.includes(row.id)
          ? x.blocked.filter((id) => id !== row.id)
          : [...x.blocked, row.id];
    }, "وضعیت به‌روز شد");
  }
  const display = (v: string | number, i: number) =>
    typeof v === "string" ? v : customers && i === 3 ? date(v) : num(v);
  const terms = query.trim().split(/\s+/).map(normalizeSearch);
  const phrase = normalizeSearch(query);
  const exactName = phrase && rows.some((r) => normalizeSearch(String(r.cells[1])) === phrase);
  const results = rows
    .filter((r) => {
      if (exactName) return normalizeSearch(String(r.cells[1])) === phrase;
      const values = [...r.cells.map(display), r.extra || ""].map(
        normalizeSearch,
      );
      return terms.every((t) => values.some((v) => v.includes(t)));
    })
    .sort((a, b) => {
      const x = a.cells[sort.column],
        y = b.cells[sort.column];
      return (
        (typeof x === "number" && typeof y === "number"
          ? x - y
          : collator.compare(String(x), String(y))) * (sort.desc ? -1 : 1)
      );
    });
  const size = 10,
    pages = Math.ceil(results.length / size),
    current = Math.min(page, Math.max(0, pages - 1));
  return (
    <section className="directory box">
      <div className="directory-tools">
        <h2>
          {title} <small aria-live="polite">{num(results.length)} مورد</small>
        </h2>
        <label>
          <Search size={19} aria-hidden="true" />
          <input
            type="search"
            aria-label={"جست‌وجو در " + title}
            value={query}
            onChange={(e) => {
              search(e.target.value);
              go(0);
            }}
            placeholder={
              customers
                ? "نام، شناسه یا آخرین سفارش"
                : "نام، شناسه، غرفه یا شهر"
            }
          />
        </label>
      </div>
      <div
        className="directory-scroll"
        tabIndex={0}
        role="region"
        aria-label={"جدول " + title}
      >
        <table aria-label={title}>
          <thead>
            <tr>
              {columns.map((label, i) => {
                const selected = sort.column === i,
                  Icon = selected
                    ? sort.desc
                      ? ArrowDown
                      : ArrowUp
                    : ArrowUpDown;
                return (
                  <th
                    scope="col"
                    key={label}
                    aria-sort={
                      selected
                        ? sort.desc
                          ? "descending"
                          : "ascending"
                        : undefined
                    }
                  >
                    <button
                      onClick={() => {
                        setSort({ column: i, desc: selected && !sort.desc });
                        go(0);
                      }}
                    >
                      {label}
                      <Icon size={15} aria-hidden="true" />
                    </button>
                  </th>
                );
              })}
              <th scope="col">عملیات</th>
            </tr>
          </thead>
          <tbody>
            {results.slice(current * size, (current + 1) * size).map((r) => (
              <tr key={r.id}>
                {r.cells.map((v, i) => (
                  <td key={i}>
                    {columns[i].startsWith("وضعیت") ? (
                      <span
                        className="directory-status"
                        data-active={v === "فعال"}
                      >
                        {v}
                      </span>
                    ) : (
                      display(v, i)
                    )}
                  </td>
                ))}
                <td>
                  {r.href && (
                    <a href={r.href}>
                      {customers ? "آخرین سفارش" : "مشاهده غرفه"}
                    </a>
                  )}
                  {r.action && (
                    <button
                      className="directory-action"
                      onClick={() => toggle(r)}
                    >
                      {r.action}
                    </button>
                  )}
                  {!r.href && !r.action && "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!results.length && (
        <p role="status">
          {query ? "نتیجه‌ای پیدا نشد" : "هنوز موردی ثبت نشده است"}{" "}
          {query && (
            <button
              onClick={() => {
                search("");
                go(0);
              }}
            >
              پاک کردن جست‌وجو
            </button>
          )}
        </p>
      )}
      {pages > 1 && (
        <div className="directory-pages">
          <button disabled={!current} onClick={() => go(current - 1)}>
            قبلی
          </button>{" "}
          صفحهٔ {num(current + 1)} از {num(pages)}{" "}
          <button
            disabled={current + 1 >= pages}
            onClick={() => go(current + 1)}
          >
            بعدی
          </button>
        </div>
      )}
    </section>
  );
}
