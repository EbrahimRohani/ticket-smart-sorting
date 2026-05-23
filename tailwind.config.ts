import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        snapp: {
          primary: "#ed071a",
          secondary: "#575eff",
          background: "#ffffff",
          dim: "#f8f9fd",
          outline: "#ebecf2",
          text: "#040a1fde",
          muted: "#040a1f99"
        }
      },
      borderRadius: {
        snapp: "8px"
      }
    }
  },
  plugins: []
};

export default config;
