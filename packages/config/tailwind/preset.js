/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      colors: {
        // Legacy Brand Tokens
        navy: {
          DEFAULT: "var(--color-navy, #042859)",
          dark: "#021633"
        },
        red: {
          DEFAULT: "var(--color-red, #d32027)",
          hover: "#b81b21"
        },
        blue: {
          DEFAULT: "var(--color-blue, #0d6efd)",
          hover: "#0b5ed7"
        },
        "mid-blue": "var(--color-mid-blue, #386c99)",
        ink: {
          DEFAULT: "var(--color-ink, #212529)",
          muted: "var(--color-muted, #545f6c)"
        },
        muted: "var(--color-muted, #545f6c)",
        line: "var(--color-line, #e6e6e6)",
        ground: "var(--color-ground, #e8edf3)",
        skeleton: "var(--color-skeleton, #cfd8e3)",
        notice: {
          bg: "var(--color-notice-bg, #faf1ed)",
          accent: "var(--color-notice-accent, #ff7733)"
        },

        // Backward compatibility mappings
        paper: "var(--color-paper, #ffffff)",
        monsoon: {
          DEFAULT: "var(--color-monsoon, #042859)",
          hover: "#031c3f"
        },
        laterite: {
          DEFAULT: "var(--color-laterite, #d32027)",
          hover: "#b81b21"
        },
        mist: "var(--color-mist, #e6e6e6)",
        brass: "var(--color-brass, #B98A3E)"
      },
      backgroundImage: {
        "gradient-brand": "var(--gradient-brand)"
      },
      fontFamily: {
        poppins: ["var(--font-poppins)", "Poppins", "-apple-system", "sans-serif"],
        quicksand: ["var(--font-quicksand)", "Quicksand", "-apple-system", "sans-serif"],
        sans: ["var(--font-poppins)", "Poppins", "-apple-system", "sans-serif"],
        body: ["var(--font-poppins)", "Poppins", "-apple-system", "sans-serif"],
        display: ["var(--font-poppins)", "Poppins", "sans-serif"],
        accent: ["var(--font-quicksand)", "Quicksand", "sans-serif"],
        malayalam: ["var(--font-malayalam)", "Noto Sans Malayalam", "sans-serif"]
      },
      borderRadius: {
        pill: "var(--radius-pill, 9999px)"
      },
      aspectRatio: {
        "4/3": "4 / 3",
        "16/9": "16 / 9"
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
        hairline: "var(--border-hairline, #e6e6e6)"
      }
    }
  },
  plugins: []
};
