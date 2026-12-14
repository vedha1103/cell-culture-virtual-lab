/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        display: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        mono: ['Inter', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        lab: {
          bg: '#F7F9FB',
          secondary: '#EEF3F8',
          white: '#FFFFFF',
          ink: '#0F2A4A',
          inkHover: '#173C66',
          blue: '#0F2A4A',
          cyan: '#1E4E79',
          green: '#2E8B57',
          danger: '#D64545',
          text: '#1F2937',
        },
      },
      boxShadow: {
        glass: '0 4px 20px rgba(15, 42, 74, 0.08)',
        clinical: '0 6px 24px rgba(15, 42, 74, 0.14)',
      },
    },
  },
  plugins: [],
};
