import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/store/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1rem",
        md: "1.5rem",
        lg: "2rem",
        xl: "2.5rem"
      }
    },
    extend: {
      colors: {
        border: "rgba(255,255,255,0.12)",
        background: {
          DEFAULT: "#0F0F0F",
          light: "#FFFFFF",
          elevated: "#171A23",
          card: "rgba(17, 24, 39, 0.58)"
        },
        foreground: {
          DEFAULT: "#FFFFFF",
          muted: "#9CA3AF",
          dark: "#111827"
        },
        brand: {
          blue: "#3B82F6",
          purple: "#8B5CF6",
          green: "#10B981",
          amber: "#F59E0B",
          red: "#EF4444"
        }
      },
      fontFamily: {
        sans: ["var(--font-inter)"],
        mono: ["var(--font-fira-code)"]
      },
      backgroundImage: {
        "hero-grid":
          "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
        "hero-radial":
          "radial-gradient(circle at top, rgba(59,130,246,0.22), transparent 38%), radial-gradient(circle at 80% 20%, rgba(139,92,246,0.2), transparent 32%), radial-gradient(circle at 20% 80%, rgba(16,185,129,0.18), transparent 28%)"
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(255,255,255,0.08), 0 18px 60px rgba(15, 23, 42, 0.55)",
        "glow-blue": "0 0 0 1px rgba(59,130,246,0.2), 0 18px 50px rgba(59,130,246,0.18)"
      },
      borderRadius: {
        "4xl": "2rem"
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" }
        },
        pulseSoft: {
          "0%, 100%": { opacity: "0.55", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.04)" }
        }
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        "pulse-soft": "pulseSoft 4s ease-in-out infinite"
      }
    }
  },
  plugins: []
};

export default config;
