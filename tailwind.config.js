/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        diorama: {
          slate: "#1B2228",
          wood: "#F4EFE6",
          fresh: "#2A9D8F",
          salt: "#264653",
          gold: "#E9C46A",
          vermilion: "#E76F51",
        },
      },
      fontFamily: {
        sans: [
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Microsoft YaHei"',
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        mono: ['"SF Mono"', '"JetBrains Mono"', "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
