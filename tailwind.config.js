/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0d1117",
        card: "#111827",
        border: "#1e293b",
        primary: "#f97316", // orange - heat
        critical: "#ef4444", // red
        safe: "#22c55e", // green
        warning: "#eab308", // yellow
        info: "#3b82f6", // blue
        textPrimary: "#e2e8f0",
        textMuted: "#64748b",
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'monospace'],
      },
      borderRadius: {
        'card': '12px',
        'tag': '6px',
      }
    },
  },
  plugins: [],
}
