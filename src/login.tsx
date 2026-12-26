"use client";
import { useState } from "react";
import { Store, UserRound } from "lucide-react";
export default function Login({
  onLogin,
  blocked,
  selling,
}: {
  onLogin: (user: number) => void;
  blocked: number[];
  selling: boolean;
}) {
  const [show, toggle] = useState(false);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(username: string, password: string) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (r.status === 401)
        return setError("نام کاربری یا رمز عبور اشتباه است.");
      if (!r.ok) throw Error();
      const { user } = await r.json();
      if (blocked.includes(user)) return setError("این حساب تعلیق شده است.");
      onLogin(user);
    } catch {
      setError("ارتباط برقرار نشد. دوباره تلاش کن.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      className="access"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        submit(String(f.get("username")).trim(), String(f.get("password")));
      }}
    >
      <h2>{selling ? "ورود به پنل فروشنده" : "ورود به از خانه"}</h2>
      <label>
        نام کاربری
        <input
          required
          name="username"
          dir="ltr"
          autoComplete="username"
          maxLength={100}
        />
      </label>
      <label>
        رمز عبور
        <input
          required
          type={show ? "text" : "password"}
          dir="ltr"
          name="password"
          autoComplete="current-password"
          maxLength={256}
        />
      </label>
      <button type="button" onClick={() => toggle(!show)}>
        {show ? "پنهان کردن رمز" : "نمایش رمز عبور"}
      </button>
      {error && <em role="alert">{error}</em>}
      <button className="btn" disabled={busy}>
        {busy ? "در حال ورود…" : "ورود"}
      </button>
      <small>ورود آزمایشی</small>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          className="secondary"
          disabled={busy}
          onClick={() => submit("buyer", "demo1234")}
        >
          <UserRound size={20} />
          خریدار
        </button>
        <button
          type="button"
          className="secondary"
          disabled={busy}
          onClick={() => submit("seller", "demo1234")}
        >
          <Store size={20} />
          فروشنده
        </button>
      </div>
    </form>
  );
}
