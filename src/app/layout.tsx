import "@fontsource-variable/vazirmatn";
import "@fontsource/lalezar/arabic-400.css";
import "./globals.css";
import "./az.css";
export const viewport = { themeColor: "#214f40" };
export const metadata = {
  title: "از خانه | Azkhane",
  description:
    "خرید مستقیم خوراکی‌های محلی و دست‌سازه‌ها از تولیدکنندگان ایرانی",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <link
          rel="preload"
          as="image"
          href="/mobile.webp"
          media="(max-width:760px)"
          fetchPriority="high"
        />
        <link
          rel="preload"
          as="image"
          href="/hero.webp"
          media="(min-width:761px)"
          fetchPriority="high"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
