/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        pos: {
          bg: '#111827',
          surface: '#1f2937',
          card: '#374151',
          border: '#4b5563',
          accent: '#10b981',
        },
      },
      minHeight: {
        touch: '48px',
      },
      boxShadow: {
        pos: '0 4px 24px rgba(0,0,0,0.35)',
        'pos-lg': '0 8px 32px rgba(0,0,0,0.45)',
      },
    },
  },
  plugins: [],
};
