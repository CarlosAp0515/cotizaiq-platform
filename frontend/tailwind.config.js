/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#102F28',
          800: '#163D34',
          700: '#1D4E42',
        },
        brand: {
          DEFAULT: '#087F5B',
          hover: '#066B4C',
          soft: '#DCECE4',
          subtle: '#EEF6F2',
        },
        limeiq: {
          DEFAULT: '#C8F36A',
          hover: '#B9EA50',
          soft: '#F1FBD9',
        },
        canvas: '#F8F8F2',
        ink: {
          DEFAULT: '#172B27',
          secondary: '#61736D',
          muted: '#7B8C86',
        },
        line: '#E3E9E5',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        num: ['"Manrope"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(16, 47, 40, 0.04), 0 4px 16px rgba(16, 47, 40, 0.04)',
        card: '0 2px 6px rgba(16, 47, 40, 0.05), 0 12px 28px -8px rgba(16, 47, 40, 0.08)',
        hero: '0 20px 44px -16px rgba(16, 47, 40, 0.35)',
      },
    },
  },
  plugins: [],
};
