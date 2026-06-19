/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: '#1B3A2D',      // primary dark
        moss: '#2D5E42',        // primary action
        sage: '#7FA98A',        // accent
        mist: '#C8DDD0',        // light fill
        cream: '#F5F0E8',       // background
        paper: '#FDFAF5',       // surface
        bark: '#5C3D2E',        // warm brown
        sun: '#E8C547',         // highlight/streak
        ember: '#D4603A',       // warning/top offender
        sky: '#5B8FA8',         // info/travel
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        sans: ['"DM Sans"', 'sans-serif'],
      },
      borderRadius: {
        'card': '12px',
        'input': '8px',
        'pill': '20px',
        'chip': '9999px',
      },
      boxShadow: {
        'default-shadow': '0 2px 12px rgba(27,58,45,0.08)',
      }
    },
  },
  plugins: [],
}
