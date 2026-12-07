import type { Config } from "tailwindcss";

const c = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: ["selector", '[data-theme="dark"]'],
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: c("bg"),
        surface: c("surface"),
        surface2: c("surface-2"),
        ink: c("ink"),
        soft: c("ink-soft"),
        line: c("line"),
        brand: c("brand"),
        primary: c("primary"),
        onprimary: c("on-primary"),
        saffron: c("saffron"),
        sun: c("sun"),
        onsaffron: c("on-saffron"),
        ok: c("ok"),
        warn: c("warn"),
        bad: c("bad"),
      },
      fontFamily: {
        display: ["var(--font-display)", "Plus Jakarta Sans", "Poppins", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "Inter", "Hind", "system-ui", "sans-serif"],
        accent: ["var(--font-accent)", "Fraunces", "Georgia", "serif"],
      },
      borderRadius: { arch: "5.5rem" },
      boxShadow: {
        lift: "0 1px 0 rgb(var(--line) / .8), 0 18px 40px -18px rgb(var(--shadow) / .35)",
        glow: "0 0 0 1px rgb(var(--saffron) / .5), 0 14px 40px -12px rgb(var(--saffron) / .55)",
      },
      keyframes: {
        rise: { from: { opacity: "0", transform: "translateY(26px)" }, to: { opacity: "1", transform: "none" } },
        fade: { from: { opacity: "0" }, to: { opacity: "1" } },
        pop: { from: { opacity: "0", transform: "scale(.96) translateY(6px)" }, to: { opacity: "1", transform: "none" } },
        shimmer: { "100%": { transform: "translateX(100%)" } },
      },
      animation: {
        rise: "rise .7s cubic-bezier(.2,.7,.2,1) both",
        fade: "fade .5s ease both",
        pop: "pop .22s cubic-bezier(.2,.7,.2,1) both",
      },
    },
  },
  plugins: [],
};
export default config;
