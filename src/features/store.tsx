import { attributes, details, discount } from "../data";
import { useState, useRef, useEffect, ReactNode } from "react";
import {
  Search,
  ArrowLeft,
  Heart,
  Star,
  Plus,
  Minus,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Store,
  ShoppingBag,
  House,
  LayoutGrid,
  MessagesSquare,
  UserRound,
  X,
  Scale,
  SlidersHorizontal,
} from "lucide-react";
import {
  Data,
  visible,
  active,
  clean,
  num,
  money,
  price,
  photo,
  art,
  departments,
  dept,
  province,
  owners,
  digits,
} from "../data";
import * as Slider from "@radix-ui/react-slider";
import { motion } from "motion/react";
export type Model = {
  d: Data;
  user: number;
  go: (s: string) => void;
  open: (s: string) => void;
  like: (i: number) => void;
  quantity: (i: number, n: number) => void;
  chat: (i: number, s: string) => void;
  update: (fn: (x: Data) => void, s?: string, to?: string) => Promise<boolean>;
  say: (s: string) => void;
  match: number[];
  compare: (i: number) => void;
};
export function Art({ i }: { i: number }) {
  return <img loading="lazy" src={"/icon" + i + ".webp"} alt="" />;
}
export function Blank({
  i = 9,
  children,
}: {
  i?: number;
  children: ReactNode;
}) {
  return (
    <div className="blank">
      <Art i={i} />
      {children}
    </div>
  );
}
export const items = (d: Data) =>
  d.products.map((_, i) => i).filter((i) => visible(d, i));
const stars = (d: Data, i: number) => {
  const a = d.reviews.filter(
    (r) => r.id === i && !d.hiddenReviews.includes(r.order),
  );
  return {
    n: a.length,
    avg: a.length
      ? Math.round((a.reduce((v, r) => v + r.stars, 0) * 10) / a.length) / 10
      : 0,
  };
};
const sold = (d: Data, i: number) =>
  d.orders.reduce((v, o) => v + (o.lines.find((l) => l.id === i)?.qty || 0), 0);
const prep = (d: Data, i: number) =>
  (d.products[i] as { days?: number }).days || 1 + (i % 4);
function matchName(d: Data, i: number, q: string) {
  const p = d.products[i];
  return clean(
    p.name + " " + d.shops[p.shop].name + " " + d.categories[p.cat],
  ).includes(clean(q));
}
export function SearchBox({ m, q }: { m: Model; q: string }) {
  const [value, set] = useState(q),
    [show, toggle] = useState(false),
    [history, save] = useState<string[]>([]),
    { d } = m;
  useEffect(() => {
    set(q);
    toggle(false);
    save(JSON.parse(localStorage.azQueries || "[]"));
  }, [q]);
  const suggestions = items(d)
    .filter((i) => matchName(d, i, value))
    .slice(0, 4);
  return (
    <form
      className="search"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) toggle(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") toggle(false);
      }}
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim())
          localStorage.azQueries = JSON.stringify(
            [value, ...history.filter((s) => s !== value)].slice(0, 5),
          );
        toggle(false);
        m.go("/shop?q=" + encodeURIComponent(value.trim()));
      }}
    >
      <button aria-label="جست‌وجو">
        <Search />
      </button>
      <input
        aria-label="جست‌وجوی محصولات"
        autoComplete="off"
        value={value}
        onFocus={() => toggle(true)}
        onChange={(e) => {
          set(e.target.value);
          toggle(true);
        }}
        placeholder="جست‌وجو در محصولات و غرفه‌ها..."
      />
      {show && (
        <div className="suggest" onClick={() => toggle(false)}>
          {!value && (
            <>
              <b>جست‌وجوهای اخیر</b>{" "}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  save([]);
                  localStorage.removeItem("azQueries");
                }}
              >
                پاک کردن
              </button>
              <div className="row">
                {history.map((s) => (
                  <a key={s} href={"/shop?q=" + encodeURIComponent(s)}>
                    {s}
                  </a>
                ))}
              </div>
              <b>پیشنهاد از خانه</b>
            </>
          )}
          {suggestions.map((i) => (
            <a key={i} href={"/products/" + i}>
              <img src={photo(d, i)} alt="" />
              {d.products[i].name} <small>{money(price(d, i))}</small>
            </a>
          ))}
          {d.shops.map(
            (s, i) =>
              active(d, i) &&
              value &&
              s.name.includes(value) && (
                <a key={i} href={"/shops/" + i}>
                  <Store />
                  {s.name}
                </a>
              ),
          )}
          {d.categories.map(
            (s, i) =>
              value &&
              s.includes(value) && (
                <a key={i} href={"/shop?cat=" + i}>
                  {s}
                </a>
              ),
          )}
          <button>
            همه نتایج <ArrowLeft size={17} />
          </button>
        </div>
      )}
    </form>
  );
}
export function Mega({ d }: { d: Data }) {
  return (
    <div className="mega">
      {departments.map((n, i) => (
        <div key={i}>
          <a href={"/shop?dept=" + i}>
            <Art i={[2, 4, 1, 5, 7, 8, 6][i]} />
            <b>{n}</b>
          </a>
          {d.categories.map(
            (c, j) =>
              dept(j) === i && (
                <a key={j} href={"/shop?cat=" + j}>
                  {c}
                </a>
              ),
          )}
        </div>
      ))}
    </div>
  );
}
export function Mobile({ m, path }: { m: Model; path: string }) {
  return (
    <div className="mobilebar">
      {[House, LayoutGrid, ShoppingBag, MessagesSquare, UserRound].map(
        (Icon, i) => {
          const href = [
            "/",
            "",
            "/cart",
            "/messages",
            m.user === 4 ? "/admin" : m.user === 2 ? "/seller" : "/account",
          ][i];
          return (
            <button
              key={i}
              className={path === href ? "on" : ""}
              onClick={() =>
                i === 1
                  ? m.open("categories")
                  : i >= 3 && !m.user
                    ? m.open("login")
                    : m.go(href)
              }
            >
              <Icon size={21} />
              {["خانه", "دسته‌ها", "سبد", "پیام‌ها", "حساب"][i]}
              {i === 2 && Object.keys(m.d.cart).length > 0 && (
                <b>{num(Object.keys(m.d.cart).length)}</b>
              )}
            </button>
          );
        },
      )}
    </div>
  );
}
function gallery(d: Data, i: number) {
  const p = d.products[i];
  return d.photos[i]?.length
    ? d.photos[i]
    : [photo(d, i), ...(p.pic < 12 ? ["/" + (p.pic + 12) + ".webp"] : [])];
}
export function Qty({
  m,
  i,
  quick = false,
}: {
  m: Model;
  i: number;
  quick?: boolean;
}) {
  const [shown, toggle] = useState(false);
  const variants =
    quick && m.d.products[i].pic < 12
      ? items(m.d).filter(
          (k) =>
            m.d.products[k].shop === m.d.products[i].shop &&
            m.d.products[k].pic === m.d.products[i].pic,
        )
      : [];
  const p = m.d.products[i],
    n = m.d.cart[i] || 0;
  return (
    <div className="qty">
      <button
        disabled={n >= p.stock}
        aria-label="افزودن به سبد"
        onClick={() =>
          !n && variants.length > 1 ? toggle(true) : m.quantity(i, n + 1)
        }
      >
        <Plus size={19} />
      </button>
      {shown && (
        <dialog
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onCancel={() => toggle(false)}
        >
          <div className="stack">
            <button onClick={() => toggle(false)}>بستن</button>
            <h3>انتخاب اندازه</h3>
            {variants.map((k) => (
              <button
                key={k}
                className="secondary"
                disabled={!m.d.products[k].stock}
                onClick={() => {
                  toggle(false);
                  m.quantity(k, (m.d.cart[k] || 0) + 1);
                }}
              >
                {m.d.products[k].name} · {money(price(m.d, k))}
              </button>
            ))}
          </div>
        </dialog>
      )}
      {n > 0 && (
        <>
          {num(n)}
          <button aria-label="کم کردن" onClick={() => m.quantity(i, n - 1)}>
            <Minus size={17} />
          </button>
        </>
      )}
    </div>
  );
}
function Card({ m, i }: { m: Model; i: number }) {
  const { d } = m,
    p = d.products[i],
    s = d.shops[p.shop],
    r = stars(d, i),
    pics = gallery(d, i),
    off = discount(d, i),
    start = useRef(0),
    [alt, flip] = useState(false),
    [preview, peek] = useState(false),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  return (
    <article onMouseEnter={() => flip(true)} onMouseLeave={() => flip(false)}>
      <a
        href={"/products/" + i}
        onTouchStart={(e) => {
          start.current = e.touches[0].clientX;
          timer.current = setTimeout(() => peek(true), 600);
        }}
        onTouchMove={() => clearTimeout(timer.current)}
        onTouchCancel={() => clearTimeout(timer.current)}
        onContextMenu={(e) => e.preventDefault()}
        onTouchEnd={(e) => {
          clearTimeout(timer.current);
          if (Math.abs(e.changedTouches[0].clientX - start.current) > 45)
            flip(!alt);
        }}
      >
        <figure>
          <img
            loading="lazy"
            src={pics[0].replace(/^\/(\d+)\.webp$/, "/thumb$1.webp")}
            alt=""
          />
          {alt && pics[1] && (
            <img
              loading="lazy"
              className={"second " + (alt ? "shown" : "")}
              src={pics[1]}
              alt=""
            />
          )}
          <div className="tags">
            {!p.stock ? (
              <b>ناموجود</b>
            ) : (
              <>
                {!!off && <b>{num(off)}٪</b>}
                {p.stock <= 3 ? (
                  <span>تنها {num(p.stock)} عدد</span>
                ) : s.shipping === 0 ? (
                  <span>ارسال رایگان</span>
                ) : null}
              </>
            )}
          </div>
        </figure>
        <h3>{p.name}</h3>
      </a>
      <div className="between">
        <a href={"/shops/" + p.shop}>
          <small>
            <MapPin size={14} />
            {s.city} · {s.name}
          </small>
        </a>
        {!!r.n && (
          <small>
            <Star size={15} fill="#e69a35" stroke="none" />
            {num(r.avg)} ({num(r.n)})
          </small>
        )}
      </div>
      {preview && (
        <dialog
          onCancel={() => peek(false)}
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
        >
          <div className="stack">
            <button onClick={() => peek(false)}>بستن</button>
            <img src={pics[0]} alt={p.name} />
            <h3>{p.name}</h3>
            {p.detail}
            <a className="btn" href={"/products/" + i}>
              دیدن محصول
            </a>
          </div>
        </dialog>
      )}
      <div className="between buyline">
        <Qty m={m} i={i} quick />
        <strong>
          {!!off && <del>{num(p.price)}</del>}
          {p.stock ? money(price(d, i)) : "ناموجود"}
        </strong>
      </div>
      <button
        className={
          "heart " + (m.user === 1 && d.likes.includes(i) ? "liked" : "")
        }
        aria-label="علاقه‌مندی"
        onClick={() => m.like(i)}
      >
        <Heart size={20} />
      </button>
      <button
        className={"scaleBtn " + (m.match.includes(i) ? "on" : "")}
        aria-label="مقایسه"
        onClick={() => m.compare(i)}
      >
        <Scale size={17} />
      </button>
    </article>
  );
}
export function Cards({
  m,
  list,
  rail = false,
}: {
  m: Model;
  list: number[];
  rail?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  return list.length ? (
    <div className="rack">
      {rail &&
        [1, -1].map((n) => (
          <button
            key={n}
            className={n === 1 ? "prev" : "next"}
            aria-label={n === 1 ? "قبلی" : "بعدی"}
            onClick={() =>
              ref.current?.scrollBy({
                left: n * ref.current.clientWidth * 0.8,
                behavior: "smooth",
              })
            }
          >
            {n === 1 ? <ChevronRight /> : <ChevronLeft />}
          </button>
        ))}
      <div ref={ref} className={"cards " + (rail ? "rail" : "")}>
        {list.map((i) => (
          <Card key={i} m={m} i={i} />
        ))}
      </div>
    </div>
  ) : (
    <Blank>
      محصولی پیدا نشد <a href="/shop">مشاهده فروشگاه</a>
    </Blank>
  );
}
export function Compare({ m }: { m: Model }) {
  return (
    <div className="compare">
      {m.match.map((i) => {
        const p = m.d.products[i],
          s = m.d.shops[p.shop];
        return (
          <div key={i}>
            <img src={photo(m.d, i)} alt="" />
            <b>{p.name}</b>
            <p>{money(price(m.d, i))}</p>
            {p.detail}
            <p>
              {s.city} · ★ {num(stars(m.d, i).avg)}
            </p>
            ارسال {money(s.shipping)}
            <p>آماده‌سازی {num(prep(m.d, i))} روز</p>
            <button onClick={() => m.compare(i)}>حذف</button>
          </div>
        );
      })}
    </div>
  );
}
export function ShopTiles({ m, list }: { m: Model; list: number[] }) {
  return (
    <div className="shoptiles">
      {list.map((i) => {
        const s = m.d.shops[i],
          rs = m.d.reviews.filter(
            (r) =>
              m.d.products[r.id]?.shop === i &&
              !m.d.hiddenReviews.includes(r.order),
          );
        return (
          <a key={i} href={"/shops/" + i}>
            <img
              className="avatar"
              src={m.d.portraits[i] || "/" + s.pic + ".webp"}
              alt=""
            />
            <h3>{s.name}</h3>
            <small>
              <MapPin size={15} />
              {s.city}{" "}
              {rs.length > 0 &&
                " · ★ " +
                  num(
                    Math.round(
                      (10 * rs.reduce((a, b) => a + b.stars, 0)) / rs.length,
                    ) / 10,
                  )}
            </small>
            <div>
              {items(m.d)
                .filter((id) => m.d.products[id].shop === i)
                .slice(0, 3)
                .map((id) => (
                  <img key={id} loading="lazy" alt="" src={photo(m.d, id)} />
                ))}
            </div>
          </a>
        );
      })}
    </div>
  );
}
// Read the CSS grid setting so pagination follows the same breakpoints as the cards.
function useGridColumns() {
  const grid = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState(3);
  useEffect(() => {
    function measure() {
      if (grid.current) {
        const n = Number(getComputedStyle(grid.current).getPropertyValue("--cols"));
        if (n > 0) setColumns(n);
      }
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  return { grid, columns };
}

export function Home({ m }: { m: Model }) {
  const { grid, columns } = useGridColumns();
  const [more, reveal] = useState(false),
    marker = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          reveal(true);
          obs.disconnect();
        }
      },
      { rootMargin: "180px" },
    );
    if (marker.current) obs.observe(marker.current);
    return () => obs.disconnect();
  }, []);
  const { d } = m,
    a = items(d),
    shops = d.shops.map((s, i) => i).filter((i) => active(d, i)),
    [headline, accent] = d.headline.split("،");
  function section(t: string, ids: number[], link: string, rail = true) {
    return ids.length ? (
      <section>
        <div className="heading">
          <h2>{t}</h2>
          <a href={link}>
            مشاهده همه <ArrowLeft size={17} />
          </a>
        </div>
        <Cards m={m} list={ids.slice(0, rail ? 12 : Math.max(6, columns * 2))} rail={rail} />
      </section>
    ) : null;
  }
  return (
    <div className="home" ref={grid}>
      <div className="bento">
        <section
          className="hero"
          style={
            d.banner
              ? {
                  backgroundImage:
                    "linear-gradient(to left,#faecd8 2%,transparent 80%),url(" +
                    d.banner +
                    ")",
                }
              : undefined
          }
        >
          <div>
            <h1>
              {headline}
              {accent && (
                <>
                  ،<br />
                  <em>{accent}</em>
                </>
              )}
            </h1>
            <p>خرید مستقیم از هنرمندان و تولیدکنندگان محلی</p>
            <a className="btn" href="/shop">
              کشف محصولات <ArrowLeft size={19} />
            </a>
          </div>
        </section>
        <a href="/shop?dept=0" className="mini food">
          <b>خوراکی‌های خانگی</b>
          <span>
            طعم‌های اصیل <ArrowLeft size={16} />
          </span>
        </a>
        <a href="/shop?dept=2" className="mini crafts">
          <b>صنایع دستی</b>
          <span>
            هنر دست ایرانی <ArrowLeft size={16} />
          </span>
        </a>
      </div>
      <div className="categories">
        {d.categories.slice(0, 9).map((c, i) => (
          <a key={i} href={"/shop?cat=" + i}>
            <Art i={i} />
            {c}
          </a>
        ))}
        <button onClick={() => m.open("categories")}>
          <LayoutGrid />
          همه دسته‌ها
        </button>
      </div>
      <div className="special">
        {section(
          "دست‌چین امروز",
          a.filter((i) => discount(d, i) && d.products[i].stock > 0),
          "/shop?off=1",
        )}
      </div>
      <div ref={marker} />
      {more ? (
        <>
          {section(
            "پرفروش‌ترین‌ها",
            [...a].sort((i, j) => sold(d, j) - sold(d, i)),
            "/shop?sort=sales",
          )}
          <div className="perks">
            {[
              "خرید مستقیم",
              "حمایت از تولید خانگی",
              "گفت‌وگو با فروشنده",
              "پیگیری سفارش",
              "تنوع محلی",
            ].map((t, i) => (
              <span key={t}>
                <Art i={[13, 10, 11, 12, 3][i]} />
                {t}
              </span>
            ))}
          </div>
          <h2>ایران را از خانه بگرد</h2>
          <div className="places">
            {shops.map((i) => {
              const s = d.shops[i];
              return (
                <a key={i} href={"/shop?city=" + encodeURIComponent(s.city)}>
                  <img loading="lazy" src={"/" + s.pic + ".webp"} alt="" />
                  <b>{s.city}</b>
                  <span>
                    {
                      d.categories[
                        d.products.find((p) => p.shop === i)?.cat ?? 0
                      ]
                    }
                  </span>
                </a>
              );
            })}
          </div>
          {section("تازه‌های بازار", [...a].reverse(), "/shop?sort=new", false)}
          <div className="heading">
            <h2>غرفه‌های منتخب</h2>
            <a href="/shops">همه غرفه‌ها ←</a>
          </div>
          <ShopTiles m={m} list={shops.slice(0, columns === 4 ? 6 : 4)} />
          {section(
            "دست‌سازه‌های خاص",
            a.filter((i) => dept(d.products[i].cat) === 2),
            "/shop?dept=2",
          )}
          {section(
            "بسته‌های هدیه",
            a.filter((i) => dept(d.products[i].cat) === 5),
            "/shop?dept=5",
          )}
          {section(
            "محبوب‌ترین محصولات",
            [...a].sort((i, j) => stars(d, j).avg - stars(d, i).avg),
            "/shop",
          )}
          <h2>آدم‌های پشت محصولات</h2>
          <div className="pair">
            {shops.slice(0, 2).map((i) => (
              <a key={i} className="story" href={"/shops/" + i}>
                <img
                  loading="lazy"
                  src={d.covers[i] || "/" + d.shops[i].pic + ".webp"}
                  alt=""
                />
                <div>
                  <h3>{d.shops[i].name}</h3>
                  {d.shops[i].bio}
                </div>
              </a>
            ))}
          </div>
          {section(
            "اخیراً دیده‌اید",
            d.recent.filter((i) => visible(d, i)),
            "/shop?recent=1",
          )}
          <div className="invite">
            <Art i={13} />
            <h2>برای دست‌ساخته‌هایت غرفه‌ای باز کن</h2>
            <button
              className="btn"
              onClick={() => (m.user === 2 ? m.go("/seller") : m.open("sell"))}
            >
              ورود فروشنده
            </button>
          </div>
        </>
      ) : (
        <div style={{ minHeight: 480 }} />
      )}
    </div>
  );
}

export function Catalog({ m, query }: { m: Model; query: string }) {
  const { d } = m,
    params = new URLSearchParams(query),
    g = (k: string) => params.get(k) || "",
    drag = useRef(0),
    [filters, toggle] = useState(false),
    [range, set] = useState([+g("min"), +g("max") || 5000000]);
  const list = items(d).filter((i) => {
    const p = d.products[i],
      s = d.shops[p.shop];
    return (
      matchName(d, i, g("q")) &&
      (!g("cat") || p.cat === +g("cat")) &&
      (!g("dept") || dept(p.cat) === +g("dept")) &&
      (!g("city") || s.city === g("city")) &&
      (!g("region") || province(p.shop) === g("region")) &&
      (!g("store") || s.name === g("store")) &&
      (!g("recent") || d.recent.includes(i)) &&
      (!g("off") || discount(d, i)) &&
      (!g("free") || !s.shipping) &&
      (!g("inStock") || p.stock) &&
      price(d, i) >= range[0] &&
      price(d, i) <= range[1] &&
      (!g("stars") || stars(d, i).avg >= +g("stars")) &&
      (!g("days") || prep(d, i) <= +g("days")) &&
      (!g("campaign") ||
        ((d.campaignFor[i] ?? i % 5) === +g("campaign") && discount(d, i))) &&
      attributes(p.cat).every((k) => !g(k) || details(d, i)[k] === g(k)) &&
      clean(p.detail + " " + Object.values(details(d, i)).join(" ")).includes(
        clean(g("spec")),
      )
    );
  });
  const score = (i: number) => {
    switch (g("sort") || (g("q") ? "match" : "popular")) {
      case "new":
        return i;
      case "sales":
        return sold(d, i);
      case "low":
        return -price(d, i);
      case "high":
        return price(d, i);
      case "off":
        return discount(d, i) || 0;
      case "match":
        return +d.products[i].name.startsWith(g("q"));
      case "stars":
        return stars(d, i).avg;
      default:
        return stars(d, i).avg * 10 + sold(d, i);
    }
  };
  list.sort((a, b) => score(b) - score(a));
  useEffect(() => {
    set([+g("min"), +g("max") || 5000000]);
  }, [query]);
  const { grid, columns } = useGridColumns();
  const batch = Math.ceil(18 / columns) * columns;
  const limit = Math.ceil(Math.max(1, +g("limit") || batch) / columns) * columns;
  function change(k: string, v: string) {
    if (v) params.set(k, v);
    else params.delete(k);
    if (k !== "limit") params.delete("limit");
    if (k === "dept" || k === "cat")
      d.categories.forEach((_, i) =>
        attributes(i).forEach((n) => params.delete(n)),
      );
    if (k === "dept") params.delete("cat");
    m.go("/shop?" + params);
  }
  const select = (k: string, t: string, values: string[], numeric = false) => (
    <label>
      {t}
      <select value={g(k)} onChange={(e) => change(k, e.target.value)}>
        <option value="">همه</option>
        {values.map(
          (v, i) =>
            v && (
              <option key={i} value={numeric ? i : v}>
                {v}
              </option>
            ),
        )}
      </select>
    </label>
  );
  return (
    <>
      <div className="heading">
        <h2>
          {g("q")
            ? "نتایج «" + g("q") + "»"
            : d.categories[parseInt(g("cat"))] ||
              departments[parseInt(g("dept"))] ||
              "فروشگاه"}
        </h2>
        <small>{num(list.length)} محصول</small>
      </div>
      <div className="catalog" ref={grid}>
        <aside
          className={filters ? "expanded" : ""}
          onTouchStart={(e) => (drag.current = e.touches[0].clientY)}
          onTouchEnd={(e) => {
            if (
              !e.currentTarget.scrollTop &&
              e.changedTouches[0].clientY - drag.current > 110
            )
              toggle(false);
          }}
        >
          <div className="between">
            <b>فیلترها</b>
            <a href="/shop">پاک کردن فیلترها</a>
          </div>
          {select("dept", "گروه", departments, true)}
          {select(
            "cat",
            "دسته‌بندی",
            d.categories.map((c, i) =>
              !g("dept") || dept(i) === +g("dept") ? c : "",
            ),
            true,
          )}
          {g("cat") &&
            attributes(+g("cat")).map((k) => {
              const values = [
                ...new Set(
                  items(d)
                    .filter((i) => d.products[i].cat === +g("cat"))
                    .map((i) => details(d, i)[k])
                    .filter(Boolean),
                ),
              ];
              return values.length ? (
                <div key={k}>{select(k, k, values)}</div>
              ) : null;
            })}
          {g("off") &&
            select(
              "campaign",
              "کمپین",
              d.campaigns.map((c, i) => (d.paused.includes(i) ? "" : c)),
              true,
            )}
          <label>قیمت به تومان</label>
          <div className="between">
            {num(range[0])} تا {num(range[1])}
          </div>
          <Slider.Root
            dir="rtl"
            className="slider"
            value={range}
            max={5000000}
            step={1000}
            onValueChange={set}
            onValueCommit={(v) => {
              params.set("min", String(v[0]));
              change("max", String(v[1]));
            }}
          >
            <Slider.Track>
              <Slider.Range />
            </Slider.Track>
            <Slider.Thumb aria-label="کمترین قیمت" />
            <Slider.Thumb aria-label="بیشترین قیمت" />
          </Slider.Root>
          {select("region", "استان", [
            ...new Set(d.shops.map((_, i) => province(i))),
          ])}
          {select(
            "city",
            "شهر",
            d.shops.map((s) => s.city),
          )}
          {select(
            "store",
            "غرفه",
            d.shops.map((s) => s.name),
          )}
          {select("stars", "حداقل امتیاز", ["3", "4", "5"])}
          {select("days", "آماده‌سازی تا چند روز", ["1", "2", "3", "4"])}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              change("spec", String(new FormData(e.currentTarget).get("spec")));
            }}
          >
            <input
              placeholder="وزن، جنس، رنگ یا ترکیبات"
              name="spec"
              defaultValue={g("spec")}
            />
            <button>جست‌وجو در مشخصات</button>
          </form>
          {["فقط موجود", "تخفیف‌دار", "ارسال رایگان"].map((t, j) => {
            const k = ["inStock", "off", "free"][j];
            return (
              <label key={k}>
                <input
                  type="checkbox"
                  checked={!!g(k)}
                  onChange={(e) => change(k, e.target.checked ? "1" : "")}
                />{" "}
                {t}
              </label>
            );
          })}
          <button className="btn" onClick={() => toggle(false)}>
            نمایش {num(list.length)} محصول
          </button>
        </aside>
        <div>
          <div className="between toolbar">
            <button className="secondary" onClick={() => toggle(!filters)}>
              <SlidersHorizontal size={17} /> فیلترها
            </button>
            <select
              aria-label="مرتب‌سازی"
              value={g("sort") || (g("q") ? "match" : "popular")}
              onChange={(e) => change("sort", e.target.value)}
            >
              {Object.entries({
                match: "مرتبط‌ترین",
                popular: "محبوب‌ترین",
                sales: "پرفروش‌ترین",
                new: "جدیدترین",
                low: "ارزان‌ترین",
                high: "گران‌ترین",
                off: "بیشترین تخفیف",
                stars: "بالاترین امتیاز",
              }).map(([v, t]) => (
                <option key={v} value={v}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="row">
            {[...params].map(
              ([k, v]) =>
                !["limit", "sort"].includes(k) &&
                v && (
                  <button
                    key={k}
                    className="secondary"
                    onClick={() => change(k, "")}
                  >
                    {(
                      {
                        dept: departments[+v],
                        cat: d.categories[+v],
                        off: "تخفیف",
                        inStock: "موجود",
                        free: "ارسال رایگان",
                        recent: "اخیر",
                      } as Record<string, string>
                    )[k] || v}
                    <X size={15} />
                  </button>
                ),
            )}
          </div>
          <Cards m={m} list={list.slice(0, limit)} />
          {list.length > limit && (
            <button
              className="btn more"
              onClick={() => change("limit", String(limit + batch))}
            >
              مشاهده محصولات بیشتر
            </button>
          )}
        </div>
      </div>
    </>
  );
}
export function Booth({ m, i }: { m: Model; i: number }) {
  const { d } = m,
    s = d.shops[i],
    [q, set] = useState(""),
    [c, choose] = useState("");
  if (!active(d, i)) return <Blank>غرفه در دسترس نیست</Blank>;
  const ids = items(d).filter((k) => d.products[k].shop === i),
    reviews = d.reviews.filter(
      (r) => ids.includes(r.id) && !d.hiddenReviews.includes(r.order),
    );
  return (
    <>
      <div
        className="storefront"
        style={{
          backgroundImage:
            "linear-gradient(90deg,transparent,#16392bed 68%),url(" +
            (d.covers[i] || "/" + s.pic + ".webp") +
            ")",
        }}
      >
        <img
          className="avatar"
          src={d.portraits[i] || "/" + s.pic + ".webp"}
          alt=""
        />
        <h1>
          {s.name} · {s.city}
        </h1>
        <p>{s.bio}</p>
        <p>
          {num(ids.reduce((v, k) => v + sold(d, k), 0))} فروش ·{" "}
          {num(reviews.length)} نظر{" "}
          {reviews.length
            ? "★ " +
              num(
                Math.round(
                  (10 * reviews.reduce((v, r) => v + r.stars, 0)) /
                    reviews.length,
                ) / 10,
              )
            : ""}
        </p>
        <div className="row">
          <button
            className="secondary"
            onClick={() => m.chat(owners[i], s.name)}
          >
            پیام به غرفه
          </button>
          <button
            onClick={() =>
              m.user !== 1
                ? m.open("login")
                : m.update((x) => {
                    x.following = x.following.includes(i)
                      ? x.following.filter((v) => v !== i)
                      : [...x.following, i];
                  })
            }
          >
            {d.following.includes(i) ? "دنبال می‌کنید" : "دنبال کردن"}
          </button>
        </div>
      </div>
      <div className="row">
        <input
          placeholder="جست‌وجو در غرفه"
          value={q}
          onChange={(e) => set(e.target.value)}
        />
        <select aria-label="دسته" onChange={(e) => choose(e.target.value)}>
          <option value="">همه دسته‌ها</option>
          {[...new Set(ids.map((k) => d.products[k].cat))].map((k) => (
            <option key={k} value={k}>
              {d.categories[k]}
            </option>
          ))}
        </select>
      </div>
      <Cards
        m={m}
        list={ids
          .filter((k) => matchName(d, k, q) && (!c || +c === d.products[k].cat))
          .sort(
            (a, b) =>
              Number(d.picks[i]?.includes(b) || false) -
              Number(d.picks[i]?.includes(a) || false),
          )}
      />
      <h2>نظر خریداران</h2>
      {reviews.slice(0, 5).map((r, j) => (
        <p key={j} className="box">
          {num(r.stars)} ★ {r.text}
        </p>
      ))}
    </>
  );
}
export function Product({ m, i }: { m: Model; i: number }) {
  const { d } = m,
    p = d.products[i],
    [index, set] = useState(0),
    [full, zoom] = useState(false),
    [magnified, magnify] = useState(false),
    [order, rank] = useState("latest"),
    [filter, sort] = useState(0),
    start = useRef(0);
  useEffect(() => {
    if (visible(d, i))
      m.update((x) => {
        x.recent = [i, ...x.recent.filter((v) => v !== i)].slice(0, 16);
      });
  }, [i]);
  if (!visible(d, i)) return <Blank i={14}>این محصول در دسترس نیست</Blank>;
  const s = d.shops[p.shop],
    r = stars(d, i),
    pics = gallery(d, i),
    amount = price(d, i),
    reviews = d.reviews.filter(
      (x) => x.id === i && !d.hiddenReviews.includes(x.order),
    ),
    g = p.detail.includes("یک کیلوگرم")
      ? 1000
      : Number(digits(p.detail).match(/(\d+) گرم/)?.[1]),
    a = items(d).filter((j) => j !== i),
    choices = a.filter(
      (j) => d.products[j].pic === p.pic && d.products[j].shop === p.shop,
    );
  return (
    <>
      <div className="row">
        <a href="/shop">فروشگاه</a> /{" "}
        <a href={"/shop?cat=" + p.cat}>{d.categories[p.cat]}</a>
      </div>
      <div className="product">
        <div>
          <button
            className="gallery"
            aria-label="مشاهدهٔ تصویر بزرگ"
            onTouchStart={(e) => (start.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (Math.abs(start.current - e.changedTouches[0].clientX) > 40)
                set((index + 1) % pics.length);
            }}
            onClick={() => zoom(true)}
          >
            <img alt={p.name} src={pics[index]} />
          </button>
          <div className="row">
            {pics.map((src, j) => (
              <button key={j} onClick={() => set(j)}>
                <img className="thumb" src={src} alt={"تصویر " + num(j + 1)} />
              </button>
            ))}
          </div>
          {d.video[i] && <video controls src={d.video[i]} />}
        </div>
        <div className="stack">
          <h2>{p.name}</h2>
          <span>
            ★ {num(r.avg)} · {num(r.n)} نظر
          </span>
          <p>{p.detail}</p>
          <dl>
            {Object.entries(details(d, i)).map(([k, v]) => (
              <div key={k} className="between">
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          {choices.length > 0 && (
            <select
              aria-label="انتخاب مدل"
              value={i}
              onChange={(e) => m.go("/products/" + e.target.value)}
            >
              {[i, ...choices].map((k) => (
                <option key={k} value={k}>
                  {d.products[k].name}
                </option>
              ))}
            </select>
          )}
          <a href={"/shops/" + p.shop}>
            <Store />
            {s.name} · {s.city}
          </a>
          <button onClick={() => m.chat(owners[p.shop], p.name)}>
            <MessagesSquare />
            پیام به غرفه
          </button>
          <div className="row">
            <button onClick={() => m.like(i)}>
              <Heart fill={d.likes.includes(i) ? "#bf542e" : "none"} />
              ذخیره
            </button>
            <button onClick={() => m.compare(i)}>
              <Scale />
              مقایسه
            </button>
          </div>
        </div>
        <div className="box stack">
          <b>{num(p.stock)} عدد موجود</b>
          {amount !== p.price && (
            <em>
              {d.campaigns[d.campaignFor[i] ?? i % 5]} · {num(discount(d, i))}٪
              تخفیف
            </em>
          )}
          <small>
            آماده‌سازی {num(prep(d, i))} روز · ارسال {money(s.shipping)}
          </small>
          {amount !== p.price && (
            <em>
              <del>{money(p.price)}</del> · {money(p.price - amount)} صرفه‌جویی
            </em>
          )}
          {!!g && (
            <small>هر ۱۰۰ گرم {money(Math.round((100 * amount) / g))}</small>
          )}
          <div className="purchase">
            <h3>{money(amount)}</h3>
            {d.cart[i] ? (
              <>
                <Qty m={m} i={i} />
                <a href="/cart">مشاهده سبد</a>
              </>
            ) : (
              <button
                className="btn"
                disabled={!p.stock}
                onClick={() => m.quantity(i, 1)}
              >
                {p.stock ? "افزودن به سبد" : "ناموجود"}
              </button>
            )}
          </div>
        </div>
      </div>
      {full && (
        <dialog
          className="zoom"
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onCancel={() => zoom(false)}
        >
          <button onClick={() => zoom(false)}>
            بستن <X />
          </button>
          <button onClick={() => magnify(!magnified)}>
            {magnified ? "اندازه اصلی" : "بزرگ‌نمایی"}
          </button>
          <img
            style={{
              width: magnified ? "160%" : "",
              maxWidth: magnified ? "none" : "",
            }}
            src={pics[index]}
            alt={p.name}
          />
          <button onClick={() => set((index + 1) % pics.length)}>
            تصویر بعدی
          </button>
        </dialog>
      )}
      <div className="box">
        <h3>از غرفهٔ {s.name}</h3>
        {s.bio}
      </div>
      <h2>نظر خریداران</h2>
      <select
        aria-label="ترتیب نظرات"
        value={order}
        onChange={(e) => rank(e.target.value)}
      >
        <option value="latest">تازه‌ترین</option>
        <option value="best">بالاترین امتیاز</option>
        <option value="worst">پایین‌ترین امتیاز</option>
      </select>
      <div className="ratingBars">
        {[5, 4, 3, 2, 1].map((n) => (
          <label key={n}>
            {num(n)} ★{" "}
            <progress
              value={reviews.filter((v) => v.stars === n).length}
              max={reviews.length || 1}
            />
          </label>
        ))}
      </div>
      <div className="row">
        {[0, 5, 4, 3, 2, 1].map((k) => (
          <button
            key={k}
            className={filter === k ? "btn" : "secondary"}
            onClick={() => sort(k)}
          >
            {k
              ? num(k) +
                " ★ (" +
                num(reviews.filter((v) => v.stars === k).length) +
                ")"
              : "همه"}
          </button>
        ))}
      </div>
      {reviews
        .filter((v) => !filter || v.stars === filter)
        .reverse()
        .sort((a, b) =>
          order === "latest"
            ? 0
            : order === "best"
              ? b.stars - a.stars
              : a.stars - b.stars,
        )
        .map((v) => {
          const key = v.order + "-" + i;
          return (
            <div className="box" key={key}>
              <b>
                ★ {num(v.stars)}{" "}
                {d.orders.some((o) => o.id === v.order) ? "خریدار محصول" : ""}
              </b>{" "}
              {v.text}
              {d.reviewPhotos[key] && (
                <img
                  src={d.reviewPhotos[key]}
                  className="avatar"
                  alt="عکس خریدار"
                />
              )}
              <p>{d.responses[key]}</p>
              <button
                onClick={() =>
                  m.update((x) => {
                    x.helpful = x.helpful.includes(key)
                      ? x.helpful.filter((a) => a !== key)
                      : [...x.helpful, key];
                  })
                }
              >
                {d.helpful.includes(key) ? "✓ " : ""}مفید بود
              </button>
              {owners[p.shop] === m.user && (
                <form
                  className="row"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const text = String(
                      new FormData(e.currentTarget).get("reply"),
                    );
                    m.update((x) => {
                      x.responses[key] = text;
                      if (x.orders.some((o) => o.id === v.order && !o.buyerId))
                        x.notices.unshift({
                          user: 1,
                          url: "/products/" + i,
                          text: "پاسخ به نظر شما",
                          read: false,
                        });
                    });
                  }}
                >
                  <input name="reply" required placeholder="پاسخ فروشنده" />
                  <button>ثبت پاسخ</button>
                </form>
              )}
            </div>
          );
        })}
      <h2>پرسش و پاسخ</h2>
      {d.questions.map(
        (v, j) =>
          v.id === i && (
            <p key={j}>
              {v.text} · {v.answer || "در انتظار پاسخ"}
            </p>
          ),
      )}
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          const text = String(new FormData(e.currentTarget).get("ask"));
          if (m.user === 1)
            m.update((x) => x.questions.push({ id: i, text, answer: "" }));
          else if (m.user === owners[p.shop])
            m.update((x) => {
              const v = x.questions.find((v) => v.id === i && !v.answer);
              if (v) v.answer = text;
            });
          else m.open("login");
          e.currentTarget.reset();
        }}
      >
        <input name="ask" required placeholder="متن پرسش یا پاسخ" />
        <button>
          {m.user === owners[p.shop] ? "پاسخ به اولین پرسش باز" : "ثبت پرسش"}
        </button>
      </form>
      {["محصولات مشابه", "از همین غرفه", "اخیراً دیده‌اید"].map((t, j) => {
        const ids = a.filter(
          (k) =>
            [
              d.products[k].cat === p.cat,
              d.products[k].shop === p.shop,
              d.recent.includes(k),
            ][j],
        );
        return ids.length ? (
          <section key={j}>
            <h2>{t}</h2>
            <Cards m={m} list={ids.slice(0, 8)} rail />
          </section>
        ) : null;
      })}
    </>
  );
}
