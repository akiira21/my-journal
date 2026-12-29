import type { Config } from "tailwindcss";

// Maps the CSS variables in styles/tokens.css to Tailwind class names.
const token = (name: string) => `hsl(var(--${name}) / <alpha-value>)`;

const colors = [
  "background", "foreground", "card", "muted", "muted-foreground", "prose",
  "subtle", "border", "brand", "brand-soft", "danger", "danger-soft",
];

const config: Config = {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: Object.fromEntries(colors.map((name) => [name, token(name)])),
    },
  },
};

export default config;
