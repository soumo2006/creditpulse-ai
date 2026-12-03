/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0B0F19",
        panel: "#121827",
        line: "#222B3D",
        mint: "#9B7CFF",
        cyan: "#58D9FF",
        muted: "#8994A8",
      },
      boxShadow: {
        glow: "0 0 35px rgba(155, 124, 255, .16)",
      },
    },
  },
  plugins: [],
};
