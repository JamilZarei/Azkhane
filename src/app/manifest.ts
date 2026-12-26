export default function manifest() {
  return {
    name: "از خانه | Azkhane",
    short_name: "از خانه",
    start_url: "/",
    display: "standalone",
    dir: "rtl",
    lang: "fa",
    theme_color: "#214f40",
    background_color: "#faf7f2",
    icons: [192, 512].map((n) => ({
      src: "/app" + n + ".png",
      sizes: n + "x" + n,
      type: "image/png",
    })),
  };
}
