"use client";
import { useEffect, useState, useRef, FormEvent, ReactNode } from "react";
import {
  ArrowLeft,
  Bell,
  ShoppingBag,
  Heart,
  UserRound,
  Store,
  LayoutGrid,
  ChevronDown,
  ChevronLeft,
  MapPin,
  Star,
  Plus,
  Minus,
  X,
  MessagesSquare,
  Sprout,
  Trash2,
  ArrowRight,
  Check,
  SlidersHorizontal,
} from "lucide-react";
import {
  seed,
  persist,
  Data,
  users,
  money,
  num,
  date,
  cats,
  pictures,
  clean,
  owners,
  groups,
  cost,
  visible,
  active,
  pay,
  stages,
  digits,
} from "./data";
const pic = (i: number) => "/" + i + ".webp";
const fields = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  return Object.fromEntries(
    [...new FormData(e.currentTarget)].map(([k, v]) => [k, String(v).trim()]),
  );
};
function Brand() {
  return (
    <a href="/" className="brand">
      <img src="/logo.svg" alt="" />
      از خانه
    </a>
  );
}
import {
  Home,
  Mobile,
  Catalog,
  Product,
  Compare,
  Mega,
  SearchBox,
  Model,
  ShopTiles,
  Booth,
  Art,
  Cards,
  Blank,
} from "./features/store";
import { photo, notify, dept } from "./data";
import dynamic from "next/dynamic";
import { motion } from "motion/react";
const Panels = () => import("./features/panels");
const Dashboard = dynamic(() => Panels().then((p) => p.Dashboard), {
  ssr: false,
});
const Directory = dynamic(() => Panels().then((p) => p.Directory));
const AdminTools = dynamic(() => Panels().then((p) => p.AdminTools));
const Studio = dynamic(() => Panels().then((p) => p.Studio));
const Inventory = dynamic(() => Panels().then((p) => p.Inventory));
const Editor = dynamic(() => Panels().then((p) => p.Editor));
const Upload = dynamic(() => Panels().then((p) => p.Upload));
import Login from "./login";
export default function Market({ verifiedAdmin }: { verifiedAdmin: boolean }) {
  const [d, set] = useState(seed),
    [user, role] = useState(0),
    [url, loc] = useState("/"),
    [modal, open] = useState(""),
    [notice, tell] = useState(""),
    [busy, wait] = useState(false),
    [zoom, focus] = useState(false),
    [ready, init] = useState(false);
  const channel = useRef<BroadcastChannel | null>(null),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined),
    lock = useRef(false);
  const [path, query] = url.split("?"),
    params = new URLSearchParams(query),
    get = (key: string) => params.get(key) || "",
    id = Number(path.split("/")[2]),
    q = get("q"),
    tab = get("tab") || "dashboard",
    shop = owners.indexOf(user),
    buyer = user === 1,
    admin = user === 4,
    seller = shop >= 0;
  function say(s: string) {
    tell(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => tell(""), 4200);
  }
  function go(to: string) {
    history.replaceState({ ...history.state, sy: window.scrollY }, "");
    history.pushState(null, "", to);
    loc(to);
    open("");
    focus(false);
    if (!to.includes("limit=")) window.scrollTo(0, 0);
  }
  useEffect(() => {
    const read = () => {
      loc(location.pathname + location.search);
      const y = history.state?.sy;
      if (y)
        requestAnimationFrame(() =>
          requestAnimationFrame(() => scrollTo(0, y)),
        );
      open("");
    };
    read();
    const stored = Number(sessionStorage.azuser);
    role(
      verifiedAdmin && (stored === 4 || location.pathname === "/admin")
        ? 4
        : [1, 2].includes(stored)
          ? stored
          : 0,
    );
    if (new URLSearchParams(location.search).has("login")) {
      open("login");
      history.replaceState(null, "", "/");
      loc("/");
    }
    const sync = () =>
      persist(0)
        .then(set)
        .catch(() => say("ذخیره‌سازی مرورگر در دسترس نیست"));
    sync().finally(() => init(true));
    const bc = new BroadcastChannel("azkhane");
    channel.current = bc;
    bc.onmessage = sync;
    window.addEventListener("popstate", read);
    return () => {
      bc.close();
      window.removeEventListener("popstate", read);
    };
  }, []);
  async function checkSession() {
    try {
      const response = await fetch("/api/session", { cache: "no-store" });
      if (response.ok && (await response.json()).admin) return true;
    } catch {
      say("ارتباط برقرار نشد");
      return false;
    }
    sessionStorage.removeItem("azuser");
    role(0);
    go("/");
    open("login");
    return false;
  }
  useEffect(() => {
    if (!admin) return;
    const check = () => void checkSession();
    const timer = setInterval(check, 30000);
    window.addEventListener("focus", check);
    window.addEventListener("pageshow", check);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", check);
      window.removeEventListener("pageshow", check);
    };
  }, [admin]);
  async function logout() {
    try {
      if (admin) {
        const r = await fetch("/api/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "logout" }),
        });
        if (!r.ok) throw Error();
      }
      sessionStorage.removeItem("azuser");
      role(0);
      go("/");
    } catch {
      say("خروج انجام نشد، دوباره تلاش کن");
    }
  }
  async function update(fn: (data: Data) => void, msg = "", to = "") {
    if (lock.current) return false;
    lock.current = true;
    wait(true);
    try {
      if (admin && !(await checkSession())) return false;
      const next = await persist(user, fn);
      set(next);
      channel.current?.postMessage(1);
      if (msg) say(msg);
      if (to) go(to);
      return true;
    } catch (e) {
      say(e instanceof Error ? e.message : "ارتباط برقرار نشد");
      return false;
    } finally {
      wait(false);
      lock.current = false;
    }
  }
  const intent = useRef<{ like?: number; chat?: string }>({});
  function login(i: number) {
    if (d.blocked.includes(i)) return say("به این بخش دسترسی نداری");
    sessionStorage.azuser = String(i);
    if (i === 4) {
      location.assign("/admin");
      return;
    }
    filter("");
    find("");
    attach([]);
    role(i);
    if (i === 1 && modal === "like" && intent.current.like !== undefined) {
      const item = intent.current.like;
      update((x) => {
        if (!x.likes.includes(item)) x.likes.push(item);
      }, "در علاقه‌مندی‌ها ذخیره شد");
    }
    if (i === 1 && modal === "chat" && intent.current.chat)
      return go(intent.current.chat);
    go(
      owners.includes(i)
        ? "/seller"
        : i === 1
          ? modal === "buy"
            ? "/checkout"
            : modal === "like" || modal === "chat"
              ? url
              : "/account"
          : "/",
    );
  }
  const unread = d.messages.filter((m) => m.to === user && !m.read).length;
  const count = Object.values(d.cart).reduce((a, b) => a + b, 0);
  const userPath = buyer ? "/account" : admin ? "/admin" : "/seller";
  function like(i: number) {
    if (!buyer) {
      intent.current = { like: i };
      return open("like");
    }
    update((x) => {
      x.likes = x.likes.includes(i)
        ? x.likes.filter((v) => v !== i)
        : [...x.likes, i];
    });
  }
  function quantity(i: number, n: number) {
    if (
      n > (d.cart[i] || 0) &&
      n <= d.products[i].stock &&
      !matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const target = document.querySelector(
        'header button[aria-label="سبد خرید"]',
      );
      const from = document.activeElement?.getBoundingClientRect(),
        to = target?.getBoundingClientRect();
      if (from && to) {
        const el = document.createElement("img");
        el.src = photo(d, i);
        el.className = "fly";
        document.body.appendChild(el);
        const motion = el.animate(
          [
            { transform: "translate(" + from.left + "px," + from.top + "px)" },
            {
              transform:
                "translate(" + to.left + "px," + to.top + "px) scale(.25)",
              opacity: 0,
            },
          ],
          { duration: 420, easing: "ease-in" },
        );
        motion.onfinish = () => el.remove();
      }
    }
    if (!n && d.cart[i]) {
      restore({ i, n: d.cart[i] });
      setTimeout(() => restore(null), 5000);
    } else restore(null);
    update(
      (x) => {
        if (n > 0 && (!visible(x, i) || n > x.products[i].stock))
          throw Error("موجودی کافی نیست");
        if (n) x.cart[i] = n;
        else delete x.cart[i];
      },
      !n ? "از سبد حذف شد" : path === "/cart" ? "" : "سبد خرید به‌روز شد",
    );
  }
  function chat(to: number, subject: string) {
    if (!user) {
      intent.current = {
        chat: "/messages?to=" + to + "&subject=" + encodeURIComponent(subject),
      };
      return open("chat");
    }
    if (to === user) return go("/messages");
    go("/messages?to=" + to + "&subject=" + encodeURIComponent(subject));
  }
  const [designWidth, resize] = useState(false),
    [rangeDays, changeDays] = useState(0),
    [match, pick] = useState<number[]>([]),
    [compact, shrink] = useState(false),
    [address, choose] = useState(""),
    [status, filter] = useState(""),
    [msgImage, attach] = useState<string[]>([]),
    [reviewImage, reviewPic] = useState<Record<string, string[]>>({}),
    [term, find] = useState("");
  useEffect(() => {
    let last = 0;
    const onScroll = () => {
      if (scrollY < 60 || scrollY < last - 10) shrink(false);
      else if (scrollY > 160 && scrollY > last) shrink(true);
      last = scrollY;
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  function compare(i: number) {
    if (match.includes(i)) {
      if (match.length === 1) open("");
      return pick(match.filter((v) => v !== i));
    }
    if (
      match.length === 3 ||
      (match.length && d.products[match[0]].cat !== d.products[i].cat)
    )
      return say("تا سه محصول هم‌دسته انتخاب کن");
    pick([...match, i]);
  }
  const m: Model = {
    d,
    user,
    go,
    open,
    like,
    quantity,
    chat,
    update,
    say,
    match,
    compare,
  };
  const header = (
    <header className={compact ? "compact" : ""}>
      <div className="wrap top">
        <Brand />
        <SearchBox m={m} q={q} />
        <div className="actions">
          <button
            className="login"
            aria-label="حساب کاربری"
            onClick={() => (user ? go(userPath) : open("login"))}
          >
            <UserRound />
            <span>
              {user ? (buyer ? "خریدار" : seller ? "فروشنده" : "مدیر") : "ورود"}
            </span>
          </button>
          {user > 0 && (
            <button aria-label="اعلان‌ها" onClick={() => open("notices")}>
              <Bell size={22} />
              {d.notices.some((n) => n.user === user && !n.read) && <em>●</em>}
            </button>
          )}
          {user > 0 && (
            <a aria-label="علاقه‌مندی‌ها" href="/account?tab=likes">
              <Heart />
            </a>
          )}
          <button
            onClick={() => (path === "/checkout" ? go("/cart") : open("bag"))}
            aria-label="سبد خرید"
          >
            <ShoppingBag />
            {count > 0 && <b>{num(count)}</b>}
          </button>
        </div>
      </div>
      <nav className="wrap">
        <button onClick={() => open("categories")}>
          <LayoutGrid />
          دسته‌بندی‌ها
          <ChevronDown size={16} />
        </button>
        <i />
        <a href="/shop">فروشگاه</a>
        <a href="/shops">غرفه‌ها</a>
        <a href="/shop?sort=new">تازه‌ها</a>
        <a href="/shop?dept=5">هدیه‌ها</a>
        <a href="/shop?off=1">پیشنهادها</a>
        <a href="/about">درباره ما</a>
        <button
          className="sell"
          onClick={() => (seller ? go("/seller") : open("sell"))}
        >
          <Store />
          {seller ? "غرفه من" : "ورود فروشنده"}
        </button>
      </nav>
      {user > 0 && (
        <div className="demo">
          <div className="wrap flex items-center gap-4 flex-wrap">
            <small>محیط آزمایشی است. پولی جابه‌جا نمی‌شود.</small>
            <a href={userPath}>پنل من</a>
            <a href="/messages">پیام‌ها {unread ? num(unread) : ""}</a>
            <button onClick={() => open("login")}>تغییر حساب</button>
            <button onClick={logout}>خروج</button>
          </div>
        </div>
      )}
    </header>
  );
  const empty = (
    <Blank i={path === "/messages" ? 11 : tab === "likes" ? 10 : 12}>
      هنوز موردی ثبت نشده است
    </Blank>
  );
  function title(t: string, link = "") {
    return (
      <div className="heading">
        <h2>{t}</h2>
        {link && (
          <a href={link}>
            مشاهده همه <ArrowLeft size={18} />
          </a>
        )}
      </div>
    );
  }
  const shops = (
    <ShopTiles
      m={m}
      list={d.shops.map((_, i) => i).filter((i) => active(d, i))}
    />
  );
  const cards = (list: number[]) => <Cards m={m} list={list} />;
  const [confirmed, confirmAddress] = useState(false),
    [failure, fail] = useState(""),
    [undo, restore] = useState<{ i: number; n: number } | null>(null);
  const [paying, pending] = useState(false);
  const [snapshot, freeze] = useState("");
  useEffect(() => {
    freeze("");
    confirmAddress(false);
    fail("");
  }, [path]);
  useEffect(() => {
    if (path === "/checkout" && ready && !snapshot)
      freeze(JSON.stringify(groups(d)));
  }, [path, ready, snapshot, d]);
  const swipe = useRef([0, 0]);
  function cart() {
    const checkout = path === "/checkout",
      rows = groups(d),
      changed = checkout && snapshot && snapshot !== JSON.stringify(rows);
    if (!rows.length)
      return (
        <div className="box stack">
          <Blank i={3}>سبد خریدت خالی است</Blank>
          <a href="/shop">رفتن به فروشگاه</a>
        </div>
      );
    return (
      <>
        {title(checkout ? "ثبت سفارش" : "سبد خرید")}
        <div className="steps">
          <b className={!checkout ? "on" : ""}>۱ سبد خرید</b>
          <span>←</span>
          <b className={checkout && !confirmed ? "on" : ""}>۲ نشانی و ارسال</b>
          <span>←</span>
          <b className={checkout && confirmed ? "on" : ""}>۳ پرداخت</b>
        </div>
        <div className="cartlayout">
          <div>
            {rows.map((g) => (
              <div className="box stack" key={g.shop}>
                <h3>{d.shops[g.shop].name}</h3>
                {g.lines.map((l) => (
                  <div
                    className="row cartitem"
                    key={l.id}
                    onTouchStart={(e) =>
                      (swipe.current = [
                        e.touches[0].clientX,
                        e.touches[0].clientY,
                      ])
                    }
                    onTouchEnd={(e) => {
                      const t = e.changedTouches[0];
                      if (
                        !checkout &&
                        Math.abs(t.clientX - swipe.current[0]) > 105 &&
                        Math.abs(t.clientY - swipe.current[1]) < 35
                      )
                        quantity(l.id, 0);
                    }}
                  >
                    <img className="thumb" src={photo(d, l.id)} alt="" />
                    <span>
                      {l.name} · {money(l.price)}
                    </span>
                    {checkout ? (
                      num(l.qty) + " عدد"
                    ) : (
                      <>
                        <button
                          aria-label="افزایش"
                          onClick={() => quantity(l.id, l.qty + 1)}
                        >
                          <Plus />
                        </button>
                        {num(l.qty)}
                        <button
                          aria-label="کاهش"
                          onClick={() => quantity(l.id, l.qty - 1)}
                        >
                          <Minus />
                        </button>
                        <button
                          onClick={() =>
                            update((x) => {
                              if (!x.saved.includes(l.id)) x.saved.push(l.id);
                              delete x.cart[l.id];
                            }, "برای بعد ذخیره شد")
                          }
                        >
                          خرید بعدی
                        </button>
                        <button
                          aria-label="حذف"
                          onClick={() => quantity(l.id, 0)}
                        >
                          <Trash2 />
                        </button>
                      </>
                    )}
                    {(!visible(d, l.id) || d.products[l.id].stock < l.qty) && (
                      <em>موجودی کافی نیست</em>
                    )}
                  </div>
                ))}
                <small>
                  کالاها {money(g.total)} · ارسال {money(g.ship)}
                </small>
              </div>
            ))}
          </div>
          <div className="summary stack">
            <small>کالاها {money(rows.reduce((a, g) => a + g.total, 0))}</small>
            <small>ارسال {money(rows.reduce((a, g) => a + g.ship, 0))}</small>
            <small>
              صرفه‌جویی{" "}
              {money(
                rows
                  .flatMap((g) => g.lines)
                  .reduce(
                    (a, l) => a + (d.products[l.id].price - l.price) * l.qty,
                    0,
                  ),
              )}
            </small>
            <h3>مبلغ نهایی {money(cost(d))}</h3>
            {modal === "bag" ? (
              <a className="btn" href="/cart">
                مشاهده سبد
              </a>
            ) : !checkout ? (
              <button
                className="btn"
                onClick={() => (buyer ? go("/checkout") : open("buy"))}
              >
                ادامه خرید و پرداخت
              </button>
            ) : changed ? (
              <a href="/cart">سبد تغییر کرده، دوباره بررسی کن</a>
            ) : (
              <form
                className="box stack"
                onSubmit={async (e) => {
                  const f = fields(e);
                  if (paying || !snapshot) return;
                  if (!confirmed) {
                    confirmAddress(true);
                    return;
                  }
                  fail("");
                  if (f.method === "reject")
                    return fail("پرداخت رد شد، تلاش دوباره");
                  if (f.method === "offline")
                    return fail("ارتباط برقرار نشد، تلاش دوباره");
                  if (f.method === "slow") {
                    pending(true);
                    setTimeout(() => {
                      pending(false);
                      fail("پاسخ نرسید، دوباره تلاش کن");
                    }, 10000);
                    return;
                  }
                  const buy = String(Date.now()).slice(-9);
                  await update(
                    (x) =>
                      pay(x, snapshot, buy, f.method === "wallet", f.address),
                    "پرداخت موفق",
                    "/receipt?buy=" + buy,
                  );
                }}
              >
                <label>
                  انتخاب نشانی
                  <select
                    name="address"
                    required
                    value={
                      d.addresses.includes(address) ? address : d.addresses[0]
                    }
                    onChange={(e) => {
                      choose(e.target.value);
                      confirmAddress(false);
                    }}
                  >
                    {d.addresses.map((a) => (
                      <option key={a}>{a}</option>
                    ))}
                  </select>
                </label>
                <a href="/account?tab=profile">مدیریت نشانی‌ها</a>
                {!confirmed ? (
                  <button className="btn" disabled={!d.addresses.length}>
                    تأیید نشانی و ارسال
                  </button>
                ) : (
                  <>
                    <small>محیط آزمایشی است. پولی جابه‌جا نمی‌شود.</small>
                    <select name="method" aria-label="روش پرداخت">
                      <option value="wallet">
                        پرداخت با کیف پول · {money(d.balance)}
                      </option>
                      <option value="gateway">درگاه آزمایشی · موفق</option>
                      <option value="reject">رد پرداخت</option>
                      <option value="slow">تأخیر</option>
                      <option value="offline">قطع خدمت</option>
                    </select>
                    <button
                      className="btn"
                      disabled={busy || paying || !d.addresses.length}
                    >
                      {paying || busy ? "در حال بررسی پرداخت" : "پرداخت"}
                    </button>
                    {failure && (
                      <div role="alert">
                        <Art i={15} />
                        {failure}
                      </div>
                    )}
                  </>
                )}
              </form>
            )}
          </div>
        </div>
      </>
    );
  }
  function orders() {
    const list = d.orders.filter(
      (o) =>
        ((buyer && !o.buyerId) || admin || o.shop === shop) &&
        (!status || o.status === +status) &&
        (!get("buy") || o.buy === get("buy")) &&
        (!get("order") || o.id === get("order")),
    );
    return list.length
      ? list.map((o) => (
          <div className="box stack" key={o.id}>
            <a href={userPath + "?tab=orders&order=" + o.id}>
              <h3>
                {d.shops[o.shop].name} · سفارش{" "}
                {digits(o.id)
                  .split("-")
                  .map((n) => num(+n))
                  .join(" / ")}
              </h3>
            </a>
            <small>
              {date(o.time)} · {stages[o.status]}{" "}
              {o.track && " · رهگیری " + o.track}
            </small>
            <div className="timeline">
              {stages.map((s, i) => (
                <span className={i <= o.status ? "done" : ""} key={s}>
                  {s}
                  <small>{o.events?.[i] ? date(o.events[i]) : ""}</small>
                </span>
              ))}
            </div>
            <p>{o.address}</p>
            {o.lines.map((l) => (
              <div key={l.id}>
                <p>
                  {l.name} × {num(l.qty)} · {money(l.price * l.qty)}
                </p>
                {buyer &&
                  o.status === 3 &&
                  !d.reviews.some((r) => r.id === l.id && r.order === o.id) && (
                    <form
                      className="row"
                      onSubmit={(e) => {
                        const f = fields(e);
                        update((x) => {
                          if (
                            !f.text ||
                            x.reviews.some(
                              (r) => r.id === l.id && r.order === o.id,
                            )
                          )
                            throw Error("نظر تکراری یا خالی است");
                          x.reviewPhotos[o.id + "-" + l.id] =
                            reviewImage[o.id + l.id]?.[0];
                          notify(
                            x,
                            owners[o.shop],
                            "نظر جدید",
                            "/products/" + l.id,
                          );
                          x.reviews.push({
                            id: l.id,
                            order: o.id,
                            text: f.text,
                            stars: +f.stars,
                          });
                        }, "نظر ثبت شد");
                      }}
                    >
                      <input required name="text" placeholder="نظر شما" />
                      <select name="stars">
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>
                            {num(n)} ستاره
                          </option>
                        ))}
                      </select>
                      <Upload
                        label="عکس نظر"
                        images={reviewImage[o.id + l.id] || []}
                        save={(a) =>
                          reviewPic({ ...reviewImage, [o.id + l.id]: a })
                        }
                      />
                      <button>ثبت نظر</button>
                    </form>
                  )}
              </div>
            ))}
            <p>
              ارسال {money(o.ship)} · جمع {money(o.total + o.ship)}
            </p>
            {((seller && o.status < 2) || (buyer && o.status === 2)) && (
              <form
                className="row"
                onSubmit={(e) => {
                  const f = fields(e);
                  update((x) => {
                    const a = x.orders.find((v) => v.id === o.id)!;
                    if (a.status !== o.status)
                      throw Error("وضعیت تغییر کرده است");
                    if (a.status === 1) {
                      if (!f.track) throw Error("کد رهگیری را وارد کن");
                      a.track = f.track;
                    }
                    a.events ??= [a.time];
                    a.status++;
                    a.events[a.status] = Date.now();
                    notify(
                      x,
                      a.status === 3 ? owners[a.shop] : a.buyerId || 1,
                      stages[a.status] + " · " + a.id,
                      (a.status === 3 ? "/seller" : "/account") + "?tab=orders",
                    );
                  });
                }}
              >
                {o.status === 1 && (
                  <input name="track" required placeholder="کد رهگیری" />
                )}
                <button className="btn">
                  {["آماده‌سازی", "ارسال سفارش", "دریافت کردم"][o.status]}
                </button>
              </form>
            )}
            {buyer && (
              <button onClick={() => chat(owners[o.shop], "سفارش " + o.id)}>
                پیام به غرفه
              </button>
            )}
            {buyer && !d.claims.some((c) => c.order === o.id) && (
              <form
                className="row"
                onSubmit={(e) => {
                  const f = fields(e);
                  update((x) => {
                    if (f.reason && !x.claims.some((c) => c.order === o.id)) {
                      notify(x, 4, "شکایت جدید", "/admin?tab=claims");
                      x.claims.unshift({
                        order: o.id,
                        reason: f.reason,
                        status: 0,
                        reply: "",
                      });
                    }
                  }, "درخواست ثبت شد");
                }}
              >
                <input name="reason" placeholder="شرح شکایت" required />
                <button>ثبت شکایت</button>
              </form>
            )}
            {buyer &&
              d.claims
                .filter((c) => c.order === o.id)
                .map((c) => (
                  <p key={c.order}>
                    پیگیری {c.order} ·{" "}
                    {["باز", "در حال بررسی", "بسته"][c.status]} · {c.reply}
                  </p>
                ))}
          </div>
        ))
      : empty;
  }
  function profile() {
    const edit = get("edit") ? +get("edit") : -1;
    return (
      <>
        <form
          className="box stack"
          onSubmit={(e) => {
            const f = fields(e);
            update((x) => {
              if (!f.name || !/^09\d{9}$/.test(digits(f.mobile)))
                throw Error("نام و موبایل معتبر وارد کن");
              x.name = f.name;
              x.mobile = digits(f.mobile);
            }, "ذخیره شد");
          }}
        >
          <input name="name" required defaultValue={d.name} />
          <input name="mobile" required defaultValue={d.mobile} />
          <button>ذخیره مشخصات</button>
        </form>
        {d.addresses.map((a, i) => (
          <div className="row box" key={i}>
            {a}
            <button
              onClick={() =>
                update((x) => {
                  x.addresses.unshift(...x.addresses.splice(i, 1));
                })
              }
            >
              {i ? "انتخاب پیش‌فرض" : "پیش‌فرض"}
            </button>
            <a href={"/account?tab=profile&edit=" + i}>ویرایش</a>
            <button onClick={() => update((x) => x.addresses.splice(i, 1))}>
              حذف
            </button>
          </div>
        ))}
        <form
          className="box stack"
          onSubmit={(e) => {
            const f = fields(e);
            update(
              (x) => {
                if (!f.address || !/^\d{10}$/.test(digits(f.post)))
                  throw Error("نشانی را کامل کن");
                x.addresses[edit >= 0 ? edit : x.addresses.length] =
                  f.address + "، " + f.post;
              },
              "نشانی ذخیره شد",
              "/account?tab=profile",
            );
          }}
        >
          <input
            name="address"
            required
            defaultValue={d.addresses[edit]
              ?.split("، ")
              .slice(0, -1)
              .join("، ")}
            placeholder="استان، شهر، نشانی کامل"
          />
          <input
            required
            name="post"
            defaultValue={d.addresses[edit]?.split("، ").at(-1)}
            placeholder="کد پستی"
          />
          <button className="btn">ذخیره نشانی</button>
          <a href="/checkout">بازگشت به تسویه</a>
        </form>
      </>
    );
  }
  function revenue() {
    const list = d.orders.filter(
        (o) =>
          (admin || o.shop === shop) &&
          (!rangeDays || o.time >= Date.now() - rangeDays * 86400000),
      ),
      sum = (done: boolean) =>
        money(
          list
            .filter((o) => (o.status === 3) === done)
            .reduce((a, o) => a + (admin ? o.fee : o.total - o.fee), 0),
        );
    return (
      <div className="stack box">
        <select
          aria-label="بازه درآمد"
          value={rangeDays}
          onChange={(e) => changeDays(+e.target.value)}
        >
          <option value="0">همه زمان‌ها</option>
          {[7, 30, 90].map((n) => (
            <option key={n} value={n}>
              {num(n)} روز
            </option>
          ))}
        </select>
        <h3>درآمد قطعی {sum(true)}</h3>
        <p>در انتظار تحویل {sum(false)}</p>
        {admin && (
          <form
            className="row"
            onSubmit={(e) => {
              const f = fields(e);
              update((x) => {
                x.rate = +f.rate;
              }, "نرخ ذخیره شد");
            }}
          >
            درصد کارمزد
            <input
              name="rate"
              type="number"
              min="0"
              max="100"
              required
              defaultValue={d.rate}
            />
            <button>ذخیره نرخ</button>
          </form>
        )}
        {list.map((o) => (
          <p key={o.id}>
            {o.id} · {stages[o.status]} · خالص {money(o.total - o.fee)} · کارمزد{" "}
            {money(o.fee)} · ارسال {money(o.ship)}
          </p>
        ))}
      </div>
    );
  }
  const images = (n: number) => (
    <select name="pic" aria-label="تصویر نمونه" defaultValue={n}>
      {seed.products.slice(0, 12).map((p, i) => (
        <option value={i} key={i}>
          {p.name}
        </option>
      ))}
    </select>
  );
  function products() {
    return get("edit") ? (
      <Editor m={m} shop={shop} id={+get("edit")} />
    ) : (
      <Inventory m={m} shop={shop} />
    );
  }
  function boothForm() {
    const s = d.shops[shop];
    return (
      <form
        className="stack box"
        onSubmit={(e) => {
          const f = fields(e);
          update((x) => {
            if (!f.name || !f.city || !f.bio) throw Error("مشخصات را کامل کن");
            Object.assign(x.shops[shop], {
              name: f.name,
              city: f.city,
              bio: f.bio,
              shipping: +f.shipping,
              pic: +f.pic,
            });
          }, "اطلاعات غرفه ذخیره شد");
        }}
      >
        <h3>{["در انتظار تأیید", "فعال", "معلق"][s.status]}</h3>
        <input
          name="name"
          placeholder="نام غرفه"
          required
          defaultValue={s.name}
        />
        <input name="city" placeholder="شهر" required defaultValue={s.city} />
        <textarea
          name="bio"
          required
          placeholder="داستان شما"
          defaultValue={s.bio}
        />
        {images(s.pic)}
        <label>
          هزینه ارسال
          <input
            name="shipping"
            type="number"
            required
            min="0"
            defaultValue={s.shipping}
          />
        </label>
        <button className="btn">ذخیره غرفه</button>
      </form>
    );
  }

  function manage() {
    if (tab === "claims")
      return d.claims.length
        ? d.claims.map((c) => {
            const o = d.orders.find((a) => a.id === c.order)!;
            return (
              <div className="box stack" key={c.order}>
                <a href={"/admin?tab=orders&order=" + c.order}>
                  سفارش {c.order}
                </a>
                <a href={"/shops/" + o.shop}>{d.shops[o.shop].name}</a>
                {c.reason}
                <div className="row">
                  <button onClick={() => chat(1, c.order)}>
                    پیام به خریدار
                  </button>
                  <button onClick={() => chat(owners[o.shop], c.order)}>
                    پیام به فروشنده
                  </button>
                </div>
                {c.status === 2 ? (
                  c.reply
                ) : (
                  <form
                    className="row"
                    onSubmit={(e) => {
                      const f = fields(e);
                      update((x) => {
                        const a = x.claims.find((a) => a.order === c.order)!;
                        if (c.status === 1 && !f.reply)
                          throw Error("پاسخ الزامی است");
                        a.reply = f.reply || "";
                        a.status = c.status + 1;
                        notify(
                          x,
                          1,
                          "به‌روزرسانی شکایت",
                          "/account?tab=orders",
                        );
                      });
                    }}
                  >
                    {c.status === 1 && (
                      <input name="reply" required placeholder="پاسخ" />
                    )}
                    <button>
                      {c.status ? "ثبت پاسخ و بستن پرونده" : "شروع بررسی"}
                    </button>
                  </form>
                )}
              </div>
            );
          })
        : empty;
    const names = d.products.map((p) => p.name);
    return (
      <>
        <form className="row">
          <input type="hidden" name="tab" value={tab} />
          <input name="q" defaultValue={q} placeholder="جست‌وجو" />
          <button>جست‌وجو</button>
        </form>
        <div
          onClickCapture={(e) => {
            if (
              (e.target as Element).closest("button") &&
              !confirm("تغییر وضعیت این مورد را تأیید می‌کنی؟")
            )
              e.stopPropagation();
          }}
        >
          {names.map(
            (n, i) =>
              n &&
              clean(n).includes(clean(q)) && (
                <div className="box row" key={i}>
                  {n}
                  <button
                    onClick={() =>
                      update((x) => {
                        x.products[i].hidden = !x.products[i].hidden;
                      })
                    }
                  >
                    {d.products[i].hidden ? "بازگرداندن" : "مخفی کردن"}
                  </button>
                </div>
              ),
          )}
        </div>
      </>
    );
  }
  function ordersPreview() {
    return (
      <>
        <h3>پیگیری سفارش</h3>
        {orders()}
      </>
    );
  }
  function panel() {
    const sections: Record<string, string> = buyer
      ? {
          dashboard: "پیشخوان",
          orders: "سفارش‌ها",
          saved: "خرید بعدی",
          following: "غرفه‌های من",
          recent: "بازدیدها",
          reviews: "نظرات من",
          likes: "علاقه‌مندی‌ها",
          wallet: "کیف پول",
          profile: "مشخصات و نشانی",
        }
      : admin
        ? {
            dashboard: "پیشخوان",
            users: "کاربران",
            vendors: "فروشندگان",
            categories: "دسته‌بندی‌ها",
            settings: "تنظیمات و بنر",
            campaigns: "کمپین‌ها",
            reports: "نظرات و گزارش‌ها",
            transactions: "تراکنش‌ها",
            shops: "غرفه‌ها",
            products: "محصولات",
            claims: "شکایات",
            revenue: "درآمد",
            orders: "سفارش‌ها",
          }
        : {
            dashboard: "پیشخوان",
            customers: "مشتریان من",
            vendors: "غرفه‌داران",
            booth: "غرفه من",
            products: "محصولات",
            orders: "سفارش‌ها",
            revenue: "درآمد",
          };
    const current = tab || Object.keys(sections)[0];
    return (
      <>
        {title(buyer ? d.name : admin ? "پنل مدیریت" : "پنل فروشنده")}
        <div className="panel">
          <div className="row tabs">
            <a href="/messages">پیام‌ها</a>
            {Object.entries(sections).map(([k, v]) => (
              <a
                className={current === k ? "btn" : "secondary"}
                key={k}
                href={userPath + "?tab=" + k}
              >
                {v}
              </a>
            ))}
          </div>
          <div>
            {!sections[current] ? (
              empty
            ) : current === "dashboard" ? (
              <>
                <Dashboard m={m} />
                {buyer && ordersPreview()}
              </>
            ) : ["users", "vendors", "shops", "customers"].includes(current) ? (
              <Directory key={current} m={m} tab={current} initial={q} />
            ) : admin &&
              [
                "categories",
                "campaigns",
                "settings",
                "reports",
                "transactions",
              ].includes(current) ? (
              <AdminTools m={m} tab={current} />
            ) : current === "following" ? (
              <ShopTiles m={m} list={d.following.filter((i) => active(d, i))} />
            ) : current === "reviews" ? (
              d.reviews
                .filter((r) =>
                  d.orders.some((o) => !o.buyerId && o.id === r.order),
                )
                .map((r) => <p key={r.order + r.id}>{r.text}</p>)
            ) : current === "recent" || current === "saved" ? (
              cards(d[current].filter((i) => visible(d, i)))
            ) : current === "orders" ? (
              <>
                <div className="row">
                  <button onClick={() => filter("")}>همه</button>
                  {stages.map((s, i) => (
                    <button
                      className={status === String(i) ? "btn" : "secondary"}
                      key={i}
                      onClick={() => filter(String(i))}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                {orders()}
              </>
            ) : current === "wallet" ? (
              <div className="box">
                <div className="wallet">
                  <h3>مانده {money(d.balance)}</h3>
                </div>
                {d.wallet.map((w) => (
                  <p key={w.buy}>
                    برداشت {money(w.amount)} · خرید {w.buy} · {date(w.time)}
                  </p>
                ))}
              </div>
            ) : current === "likes" ? (
              d.likes.some((i) => visible(d, i)) ? (
                cards(d.likes.filter((i) => visible(d, i)))
              ) : (
                empty
              )
            ) : current === "profile" ? (
              profile()
            ) : current === "revenue" ? (
              revenue()
            ) : admin ? (
              manage()
            ) : current === "booth" ? (
              <>
                <Studio m={m} shop={shop} />
                {boothForm()}
              </>
            ) : (
              products()
            )}
          </div>
        </div>
      </>
    );
  }
  const to = +get("to"),
    subject = get("subject");
  useEffect(() => {
    if (
      ready &&
      user &&
      path === "/messages" &&
      d.messages.some(
        (m) =>
          m.from === to && m.subject === subject && m.to === user && !m.read,
      )
    )
      update((x) =>
        x.messages.forEach((m) => {
          if (m.from === to && m.subject === subject && m.to === user)
            m.read = true;
        }),
      );
  }, [d.messages, ready, user, path, to, subject]);
  function messages() {
    const contacts = users.map((u, i) =>
      i === 4
        ? "پشتیبانی"
        : owners.includes(i)
          ? d.shops[owners.indexOf(i)]?.name
          : u,
    );
    const inbox = d.messages.filter((m) => m.from === user || m.to === user);
    const threads = new Map(
      inbox.map((m) => {
        const peer = m.from === user ? m.to : m.from;
        return [peer + "-" + m.subject, { peer, topic: m.subject }];
      }),
    );
    return (
      <>
        {title("پیام‌ها")}
        <div className="row">
          {contacts.map(
            (u, i) =>
              i > 0 &&
              i < 24 &&
              i !== user &&
              u &&
              (!owners.includes(i) || active(d, owners.indexOf(i))) &&
              (user === 4 || user === 1 || i === 4 || i === 1) && (
                <button
                  className="secondary"
                  key={i}
                  onClick={() => chat(i, "گفت‌وگو")}
                >
                  {u}
                </button>
              ),
          )}
        </div>
        <div className="pair">
          <div className="stack box">
            <input
              placeholder="جست‌وجوی گفت‌وگو"
              value={term}
              onChange={(e) => find(e.target.value)}
            />
            {[...threads]
              .filter(([, v]) => (contacts[v.peer] + v.topic).includes(term))
              .map(([key, { peer, topic }]) => (
                <button key={key} onClick={() => chat(peer, topic)}>
                  {contacts[peer]} · {topic} (
                  {num(
                    inbox.filter(
                      (m) => m.from === peer && m.subject === topic && !m.read,
                    ).length,
                  )}
                  )
                </button>
              ))}
            {!threads.size && empty}
          </div>
          {to > 0 && contacts[to] && to !== user && (
            <div className="box stack">
              <h3>
                {contacts[to]} · {subject}
              </h3>
              {inbox
                .filter(
                  (m) =>
                    (m.from === to || m.to === to) && m.subject === subject,
                )
                .map((m, i) => (
                  <div
                    className={"bubble " + (m.from === user ? "own" : "")}
                    key={i}
                  >
                    <small>
                      {contacts[m.from]} · {date(m.time)}
                    </small>
                    {m.image && <img src={m.image} alt="پیوست" />}
                    {/^\/products\/\d+$/.test(m.text) &&
                    visible(d, +m.text.split("/")[2]) ? (
                      <a href={m.text}>
                        <img
                          className="thumb"
                          src={photo(d, +m.text.split("/")[2])}
                          alt=""
                        />
                        {d.products[+m.text.split("/")[2]].name}
                      </a>
                    ) : (
                      <p>{m.text}</p>
                    )}
                    {m.from === user ? (
                      m.read ? (
                        "خوانده شد"
                      ) : (
                        "ارسال شد"
                      )
                    ) : (
                      <button
                        onClick={() =>
                          update((x) => {
                            x.reports.push(m.text || "پیوست تصویری");
                            notify(x, 4, "گزارش پیام", "/admin?tab=reports");
                          }, "گزارش ثبت شد")
                        }
                      >
                        گزارش پیام
                      </button>
                    )}
                  </div>
                ))}
              <form
                key={to + subject}
                className="row"
                onSubmit={async (e) => {
                  const form = e.currentTarget,
                    f = fields(e);
                  if (
                    (!f.body && !msgImage.length && !f.product) ||
                    f.body.length > 1000
                  )
                    return say("پیام باید بین ۱ تا ۱۰۰۰ نویسه باشد");
                  if (
                    await update((x) => {
                      notify(x, to, "پیام جدید", "/messages");
                      x.messages.push({
                        image: msgImage[0],
                        from: user,
                        to,
                        subject,
                        text: f.product || f.body,
                        time: Date.now(),
                        read: false,
                      });
                    })
                  ) {
                    form.reset();
                    attach([]);
                  }
                }}
              >
                <input name="body" placeholder="پیام شما" />
                <select name="product" aria-label="ارسال محصول">
                  <option value="">پیوست محصول</option>
                  {d.products.map(
                    (p, i) =>
                      visible(d, i) && (
                        <option key={i} value={"/products/" + i}>
                          {p.name}
                        </option>
                      ),
                  )}
                </select>
                <Upload label="تصویر" images={msgImage} save={attach} />
                <button className="btn">ارسال</button>
              </form>
            </div>
          )}
        </div>
      </>
    );
  }
  function content() {
    if (!ready && path !== "/")
      return (
        <div role="status" className="skeleton">
          در حال دریافت اطلاعات
        </div>
      );
    if (d.blocked.includes(user)) return <>به این بخش دسترسی نداری</>;
    if (path === "/") return <Home m={m} />;
    if (path === "/shop") return <Catalog m={m} query={query} />;
    if (path.startsWith("/products/")) return <Product m={m} i={id} />;
    if (path === "/shops")
      return (
        <>
          {title("غرفه‌ها")}
          {shops}
        </>
      );
    if (path.startsWith("/shops/")) return <Booth m={m} i={id} />;
    if (path === "/guide")
      return (
        <div className="box stack">
          <h2>راهنمای خرید و فروش</h2>
          <h3>خرید از چند غرفه</h3>
          <p>
            کالا را به سبد اضافه کن. ارسال هر غرفه جدا حساب می‌شود. در تسویه
            نشانی را تأیید کن و روش پرداخت را انتخاب کن. در این نسخه هیچ پولی
            جابه‌جا نمی‌شود.
          </p>
          <h3>پیگیری سفارش</h3>
          <p>
            در حساب خریدار، سفارش‌ها را باز کن. بعد از دریافت کالا، تحویل را
            تأیید کن. اگر مشکلی داشتی از همان‌جا شکایت را ثبت کن.
          </p>
          <h3>فروش در از خانه</h3>
          <p>
            با حساب فروشنده وارد شو. در محصولات، نام، تصاویر، قیمت و موجودی را
            وارد کن و پیش از انتشار آن‌ها را بازبینی کن. درآمد پس از تحویل قطعی
            می‌شود.
          </p>
          <button className="btn" onClick={() => open("login")}>
            ورود
          </button>
        </div>
      );
    if (path === "/about")
      return (
        <div className="box stack">
          <h2>از خانه</h2>اینجا می‌توانید با سازندگان دست‌سازه‌ها و خوراکی‌های
          محلی ایران آشنا شوید، از آن‌ها بپرسید و مستقیم از غرفه‌شان خرید کنید.
          <a className="btn" href="/shops">
            آشنایی با غرفه‌ها
          </a>
        </div>
      );
    if (path === "/design-system" && process.env.NODE_ENV === "development")
      return (
        <div className="stack">
          <h2>سیستم طراحی از خانه</h2>
          <button className="secondary" onClick={() => resize(!designWidth)}>
            پیش‌نمایش {designWidth ? "دسکتاپ" : "موبایل"}
          </button>
          <div className="stack" style={{ width: designWidth ? 360 : "100%" }}>
            <h1 style={{ font: "40px var(--heading)" }}>از دل خانه</h1>
            <h3>عنوان کارت · ۱۶ پیکسل</h3>
            <small>جزئیات و قیمت · ۱۳ پیکسل</small>
            <p>هر رنگ را برای کپی انتخاب کن.</p>
            {[
              "#214F40",
              "#A3B18A",
              "#BF542E",
              "#FAF7F2",
              "#E8DCCB",
              "#287E78",
              "#252822",
            ].map((c) => (
              <button key={c} onClick={() => navigator.clipboard.writeText(c)}>
                <span style={{ background: c, width: 60, height: 40 }} />
                {c}
              </button>
            ))}
            <div className="row">
              <button className="btn">اصلی</button>
              <button className="secondary">ثانویه</button>
              <button disabled>غیرفعال</button>
            </div>
            <input placeholder="فیلد نمونه" />
            <Mega d={d} />
            <div
              style={{
                width: "100%",
                ...({ "--cols": designWidth ? 2 : 4 } as React.CSSProperties),
              }}
            >
              {cards([0, 1, 2, 3])}
            </div>
            <div className="row">
              {[9, 10, 11, 12, 13, 14, 15].map((i) => (
                <div key={i} style={{ width: 80 }}>
                  <Art i={i} />
                </div>
              ))}
            </div>
            <button onClick={() => say("نمونه اعلان")}>آزمون اعلان</button>
            <button onClick={() => open("login")}>آزمون پنجره</button>
            <div className="skeleton">در حال بارگذاری</div>
          </div>
        </div>
      );
    if (path === "/cart") return cart();
    if (
      ![
        "/account",
        "/seller",
        "/admin",
        "/checkout",
        "/receipt",
        "/messages",
      ].includes(path)
    )
      return (
        <Blank i={14}>
          صفحه پیدا نشد <a href="/">خانه</a>
        </Blank>
      );
    if (!user)
      return (
        <button
          className="btn"
          onClick={() => {
            intent.current = {};
            open(path === "/checkout" ? "buy" : "like");
          }}
        >
          ورود به حساب
        </button>
      );
    if (path === "/checkout" && buyer && modal !== "bag") return cart();
    if (path === "/checkout" && buyer) return null;
    if (path === "/receipt" && buyer)
      return (
        <>
          <div className="blank">
            <Art i={12} />
            سفارشت ثبت شد، ممنون از خریدت
          </div>
          {title("رسید خرید " + get("buy"))}
          {orders()}
        </>
      );
    if (path === userPath) return panel();
    if (path === "/messages") return messages();
    return <>به این بخش دسترسی نداری</>;
  }
  return (
    <div
      onClick={(e) => {
        const anchor = (e.target as Element).closest("a");
        if (
          anchor &&
          anchor.origin === location.origin &&
          !e.ctrlKey &&
          !e.metaKey
        ) {
          e.preventDefault();
          go(anchor.pathname + anchor.search);
        }
      }}
    >
      {header}
      <main className="wrap" key={path === "/shop" ? path : url}>
        {content()}
      </main>
      {!path.startsWith("/products/") && <Mobile m={m} path={path} />}
      {match.length > 0 && (
        <button className="btn floating" onClick={() => open("compare")}>
          مقایسه {num(match.length)}
        </button>
      )}
      <footer>
        <div className="wrap foot">
          <div>
            <Brand />
            <p>از دل خانه، به خانه‌ی شما</p>
          </div>
          <div>
            <b>کشف محصولات</b>
            <a href="/shop">فروشگاه</a>
            <a href="/shops">غرفه‌ها</a>
          </div>
          <div>
            <b>راهنما</b>
            <a href="/guide">راهنمای خرید و فروش</a>
            <a href="/about">درباره ما</a>
            <a href="/messages?to=4&subject=پشتیبانی">پشتیبانی</a>
          </div>
          <Art i={14} />
        </div>
        <div className="wrap between">
          <button onClick={() => (seller ? go("/seller") : open("sell"))}>
            {seller ? "غرفه من" : "ورود فروشنده"}
          </button>
          <button onClick={() => open("login")}>
            {user ? "تغییر حساب" : "ورود"}
          </button>
          <button onClick={() => open("reset")}>
            بازنشانی داده‌های آزمایشی
          </button>
          <small>Azkhane · نسخه آزمایشی</small>
        </div>
      </footer>
      {modal && (
        <dialog
          className={modal}
          ref={(el) => {
            if (el && !el.open) el.showModal();
          }}
          onCancel={() => open("")}
          onClick={(e) => {
            if (e.target === e.currentTarget) open("");
          }}
        >
          <div className="stack">
            <button aria-label="بستن" onClick={() => open("")}>
              <X />
            </button>
            {modal === "categories" ? (
              <Mega d={d} />
            ) : modal === "compare" ? (
              <Compare m={m} />
            ) : modal === "bag" ? (
              cart()
            ) : modal === "notices" ? (
              <>
                <h2>اعلان‌ها</h2>
                {d.notices
                  .filter((n) => n.user === user)
                  .map((n, i) => (
                    <button
                      key={i}
                      onClick={() =>
                        update(
                          (x) => {
                            x.notices.filter((v) => v.user === user)[i].read =
                              true;
                          },
                          "",
                          n.url,
                        )
                      }
                    >
                      {n.read ? "" : "● "}
                      {n.text}
                    </button>
                  ))}
                <button
                  onClick={() =>
                    update((x) =>
                      x.notices.forEach((n) => {
                        if (n.user === user) n.read = true;
                      }),
                    )
                  }
                >
                  علامت‌گذاری همه به‌عنوان خوانده‌شده
                </button>
              </>
            ) : modal === "reset" ? (
              <>
                <p>همه داده‌های آزمایشی این مرورگر پاک شوند؟</p>
                <button
                  className="btn"
                  onClick={() =>
                    update(
                      (x) => Object.assign(x, structuredClone(seed)),
                      "بازنشانی شد",
                      "/",
                    )
                  }
                >
                  بازنشانی داده‌های آزمایشی
                </button>
              </>
            ) : (
              <Login
                onLogin={login}
                selling={modal === "sell"}
                blocked={d.blocked}
              />
            )}
          </div>
        </dialog>
      )}
      {undo && (
        <button
          className="btn undo"
          onClick={() => {
            quantity(undo.i, undo.n);
            restore(null);
          }}
        >
          بازگردانی حذف
        </button>
      )}
      {notice && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="toast"
          role="status"
        >
          {notice}
        </motion.div>
      )}
    </div>
  );
}
