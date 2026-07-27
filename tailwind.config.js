/** @type {import('tailwindcss').Config} */
import typography from '@tailwindcss/typography';

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
        dark: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
          950: '#020617',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'pulse-soft': 'pulseSoft 2s infinite',
        'spin-slow': 'spin 3s linear infinite',
        'spin-reverse-slow': 'spinReverse 4.5s linear infinite',
        'shimmer': 'shimmer 1.8s ease-in-out infinite',
        'orb-pulse': 'orbPulse 2.4s ease-in-out infinite',
        'slide-in-right': 'slideInRight 0.25s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
        spinReverse: {
          '0%': { transform: 'rotate(360deg)' },
          '100%': { transform: 'rotate(0deg)' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        orbPulse: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.85' },
          '50%': { transform: 'scale(1.15)', opacity: '1' },
        },
      },
      typography: (theme) => ({
        DEFAULT: {
          css: {
            '--tw-prose-body': theme('colors.dark.700'),
            '--tw-prose-headings': theme('colors.dark.900'),
            '--tw-prose-lead': theme('colors.dark.600'),
            '--tw-prose-links': theme('colors.primary.600'),
            '--tw-prose-bold': theme('colors.dark.900'),
            '--tw-prose-counters': theme('colors.dark.500'),
            '--tw-prose-bullets': theme('colors.dark.300'),
            '--tw-prose-hr': theme('colors.dark.200'),
            '--tw-prose-quotes': theme('colors.dark.900'),
            '--tw-prose-quote-borders': theme('colors.primary.300'),
            '--tw-prose-captions': theme('colors.dark.500'),
            '--tw-prose-code': theme('colors.dark.900'),
            '--tw-prose-pre-code': theme('colors.dark.100'),
            '--tw-prose-pre-bg': theme('colors.dark.900'),
            '--tw-prose-th-borders': theme('colors.dark.200'),
            '--tw-prose-td-borders': theme('colors.dark.200'),
            'code::before': { content: '""' },
            'code::after': { content: '""' },
          },
        },
        dark: {
          css: {
            '--tw-prose-body': theme('colors.dark.300'),
            '--tw-prose-headings': theme('colors.dark.100'),
            '--tw-prose-lead': theme('colors.dark.400'),
            '--tw-prose-links': theme('colors.primary.400'),
            '--tw-prose-bold': theme('colors.dark.100'),
            '--tw-prose-counters': theme('colors.dark.500'),
            '--tw-prose-bullets': theme('colors.dark.600'),
            '--tw-prose-hr': theme('colors.dark.700'),
            '--tw-prose-quotes': theme('colors.dark.100'),
            '--tw-prose-quote-borders': theme('colors.primary.700'),
            '--tw-prose-captions': theme('colors.dark.500'),
            '--tw-prose-code': theme('colors.dark.100'),
            '--tw-prose-pre-code': theme('colors.dark.100'),
            '--tw-prose-pre-bg': theme('colors.dark.950'),
            '--tw-prose-th-borders': theme('colors.dark.700'),
            '--tw-prose-td-borders': theme('colors.dark.700'),
            'code::before': { content: '""' },
            'code::after': { content: '""' },
          },
        },
      }),
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
  darkMode: 'class',
};