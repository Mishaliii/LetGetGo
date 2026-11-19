/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      colors: {
        paper: "var(--color-paper, #F6F1E7)",
        ink: {
          DEFAULT: "var(--color-ink, #14110F)",
          muted: "var(--text-muted, rgba(20, 17, 15, 0.72))"
        },
        monsoon: {
          DEFAULT: "var(--color-monsoon, #0F3D2E)",
          hover: "#0a291f"
        },
        laterite: {
          DEFAULT: "var(--color-laterite, #B8371F)",
          hover: "#9E2E1A"
        },
        mist: "var(--color-mist, #E4DED2)",
        brass: "var(--color-brass, #B98A3E)"
      },
      fontFamily: {
        display: ["var(--font-display)", "Fraunces", "Instrument Serif", "Georgia", "serif"],
        body: ["var(--font-body)", "Inter", "Geist", "-apple-system", "sans-serif"],
        malayalam: ["var(--font-malayalam)", "Noto Sans Malayalam", "sans-serif"]
      },
      fontSize: {
        "fluid-xs": "var(--text-xs)",
        "fluid-sm": "var(--text-sm)",
        "fluid-base": "var(--text-base)",
        "fluid-lg": "var(--text-lg)",
        "fluid-xl": "var(--text-xl)",
        "fluid-2xl": "var(--text-2xl)",
        "fluid-3xl": "var(--text-3xl)",
        "fluid-hero": "var(--text-hero)"
      },
      maxWidth: {
        prose: "60ch"
      },
      padding: {
        "section-desktop": "var(--section-padding-desktop)",
        "section-mobile": "var(--section-padding-mobile)"
      },
      borderColor: {
        hairline: "var(--border-hairline, #E4DED2)"
      }
    }
  },
  plugins: []
};
