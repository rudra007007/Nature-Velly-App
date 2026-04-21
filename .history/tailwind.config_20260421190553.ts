import type { Config } from "tailwindcss";
// eslint-disable-next-line @typescript-eslint/no-require-imports
const nativewindPreset = require("nativewind/preset");

const config: Config = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./hooks/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [nativewindPreset],
  theme: {
  extend: {
    colors: {
      primary: '#F97316',
      primaryDark: '#EA580C',
      background: '#0F0F0F',
      surface: '#1A1A1A',
      surface2: '#242424',
      textPrimary: '#F5F5F5',
      textSecondary: '#A3A3A3',
      border: '#2A2A2A',
    }
  }
},
  plugins: [],
};

export default config;