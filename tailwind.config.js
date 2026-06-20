/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      // 自定义颜色体系
      colors: {
        primary: {
          50: '#f0f4f8',
          100: '#d9e2ec',
          200: '#bcccdc',
          300: '#9fb3c8',
          400: '#829ab1',
          500: '#627d98',
          600: '#486581',
          700: '#1e3a5f',
          800: '#102a43',
          900: '#081a2d',
        },
        accent: '#c9a962',
        success: {
          50: '#e6f7ee',
          100: '#c2ecd3',
          200: '#8ddcb0',
          300: '#54c98d',
          400: '#2bb673',
          500: '#10a05a',
          600: '#0a7f46',
          700: '#085f36',
          800: '#064025',
          900: '#032012',
        },
        warning: {
          50: '#fef7e6',
          100: '#fce8b8',
          200: '#f9d77a',
          300: '#f5c03e',
          400: '#e9a80b',
          500: '#c48a09',
          600: '#9c6d07',
          700: '#745005',
          800: '#4d3404',
          900: '#251a02',
        },
        danger: {
          50: '#fdecec',
          100: '#f9cfcf',
          200: '#f39e9e',
          300: '#ec6868',
          400: '#e43838',
          500: '#cc1f1f',
          600: '#a01919',
          700: '#741212',
          800: '#4a0c0c',
          900: '#250606',
        },
        info: {
          50: '#e6f0fc',
          100: '#bdd7f6',
          200: '#80b3ef',
          300: '#458ee6',
          400: '#1d70d8',
          500: '#175ab0',
          600: '#12478c',
          700: '#0c3366',
          800: '#082142',
          900: '#041021',
        },
      },
      // 自定义字体
      fontFamily: {
        serif: ['"Noto Serif SC"', 'Georgia', 'Cambria', 'Times New Roman', 'serif'],
        sans: ['"Noto Sans SC"', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      // 自定义关键帧动画
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 5px rgba(201, 169, 98, 0.4), 0 0 15px rgba(201, 169, 98, 0.2)' },
          '50%': { boxShadow: '0 0 20px rgba(201, 169, 98, 0.7), 0 0 40px rgba(201, 169, 98, 0.4)' },
        },
      },
      // 自定义动画
      animation: {
        'fade-in-up': 'fadeInUp 0.5s ease-out forwards',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
