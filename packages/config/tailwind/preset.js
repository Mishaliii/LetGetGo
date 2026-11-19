/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      colors: {
        paper: "var(--color-paper, #F6F1E7)",
        ink: "var(--color-ink, #14110F)",
        monsoon: "var(--color-monsoon, #0F3D2E)",
        laterite: "var(--color-laterite, #B8371F)",
        mist: "var(--color-mist, #E4DED2)",
        brass: "var(--color-brass, #B98A3E)"
      },
      fontFamily: {
        display: ["var(--font-display)", "Fraunces", "Instrument Serif", "serif"],
        body: ["var(--font-body)", "Inter", "Geist", "sans-serif"],
        malayalam: ["var(--font-malayalam)", "Noto Sans Malayalam", "sans-serif"]
      }
    }
  },
  plugins: []
};
