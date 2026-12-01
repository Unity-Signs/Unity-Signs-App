import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { celadon: "#A8CFC0", ink: "#18332D", orange: "#F28B52", cream: "#F7F8F4" }, fontFamily: { sans: ["Arial", "sans-serif"] }, boxShadow: { soft: "0 12px 40px rgba(24,51,45,.08)" } } },
  plugins: []
};
export default config;