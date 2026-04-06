/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#3B82F6",
        secondary: "#10B981",
        accent: "#F97316",
        surface: "#FFFFFF",
        canvas: "#F3F4F6",
        line: "#D1D5DB",
        danger: "#EF4444",
      },
      boxShadow: {
        soft: "0 1px 2px rgb(0 0 0 / 0.05), 0 2px 8px rgb(0 0 0 / 0.06)",
        card: "0 1px 3px rgb(0 0 0 / 0.06), 0 4px 12px rgb(0 0 0 / 0.05)",
      },
    },
  },
  plugins: [],
};
