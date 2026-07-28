/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        workspace: "#15171C",
        panel: "#1D2027",
        panelLight: "#F5F5F2",
        line: "#2A2E38",
        ink: "#F5F5F2",
        subtle: "#8B92A3",
        coral: "#FF5A3C",
        coralDark: "#E8451F",
        slate: "#6B7280",
      },
      fontFamily: {
        display: ["'Sora'", "sans-serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
