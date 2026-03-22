/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'pro-blue': '#3B82F6',
        'pro-blue-light': '#EFF6FF',
        'pro-green': '#10B981',
        'pro-green-light': '#ECFDF5',
        'pro-yellow': '#F59E0B',
        'pro-yellow-light': '#FFFBEB',
        'pro-red': '#EF4444',
        'pro-red-light': '#FEE2E2',
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
      }
    },
  },
  plugins: [],
}
