/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all files that contain Nativewind classes.
  content: ["./App.tsx", "./components/**/*.{js,jsx,ts,tsx}", "./app/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: '#0B0A1E',
        surface: '#17132F',
        surface2: '#1D1645',
        primary: '#F3EEFF',
        secondary: '#C7B8FF',
        muted: '#8F83C7',
        accent: '#7C3AED',
        button: '#4F46E5',
        border: '#312F6F',
        danger: '#FB7185'

      }
    },
  },
  plugins: [],
}