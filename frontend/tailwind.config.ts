import type { Config } from 'tailwindcss';

/**
 * EventHub — Luma-inspired Light & Dark Charcoal design tokens.
 * Backed by semantic CSS variables defined in app/globals.css so every surface,
 * border, text token, and primary button flips seamlessly without !important hacks.
 */
const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: 'rgb(var(--c-navy-950) / <alpha-value>)',
          900: 'rgb(var(--c-navy-900) / <alpha-value>)',
          800: 'rgb(var(--c-navy-800) / <alpha-value>)',
          700: 'rgb(var(--c-navy-700) / <alpha-value>)',
        },
        cta: {
          DEFAULT: 'rgb(var(--c-cta-bg) / <alpha-value>)',
          hover: 'rgb(var(--c-cta-hover) / <alpha-value>)',
          ink: 'rgb(var(--c-cta-fg) / <alpha-value>)',
        },
        brand: {
          DEFAULT: 'rgb(var(--c-brand) / <alpha-value>)',
          hover: 'rgb(var(--c-brand-hover) / <alpha-value>)',
          dark: '#B12F3D',
          light: 'rgb(var(--c-brand-light) / <alpha-value>)',
          soft: 'rgb(var(--c-brand-soft) / <alpha-value>)',
        },
        sky: {
          DEFAULT: '#5E6AD2',
          soft: 'rgb(var(--c-sky-soft) / <alpha-value>)',
        },
        bg: 'rgb(var(--c-bg) / <alpha-value>)',
        subtle: 'rgb(var(--c-subtle) / <alpha-value>)',
        surface: 'rgb(var(--c-surface) / <alpha-value>)',
        elevated: 'rgb(var(--c-elevated) / <alpha-value>)',
        border: {
          DEFAULT: 'var(--c-border)',
          strong: 'var(--c-border-strong)',
        },
        ink: {
          DEFAULT: 'rgb(var(--c-ink) / <alpha-value>)',
          muted: 'rgb(var(--c-ink-muted) / <alpha-value>)',
          faint: 'rgb(var(--c-ink-faint) / <alpha-value>)',
        },
        success: {
          DEFAULT: 'rgb(var(--c-success) / <alpha-value>)',
          bg: 'rgb(var(--c-success-bg) / <alpha-value>)',
        },
        warning: {
          DEFAULT: 'rgb(var(--c-warning) / <alpha-value>)',
          bg: 'rgb(var(--c-warning-bg) / <alpha-value>)',
        },
        danger: {
          DEFAULT: 'rgb(var(--c-danger) / <alpha-value>)',
          bg: 'rgb(var(--c-danger-bg) / <alpha-value>)',
        },
      },
      fontFamily: {
        heading: ['"Sora Variable"', 'Sora', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"Inter Variable"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: { card: '16px', control: '10px' },
      boxShadow: {
        card: 'var(--shadow-card)',
        'card-hover': 'var(--shadow-card-hover)',
        pop: 'var(--shadow-pop)',
        bar: 'var(--shadow-bar)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-down': {
          '0%': { opacity: '0', transform: 'translateY(-4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translate3d(0, 0, 0)' },
          '50%': { transform: 'translate3d(0, -10px, 0)' },
        },
        'float-medium': {
          '0%, 100%': { transform: 'translate3d(0, 0, 0)' },
          '50%': { transform: 'translate3d(0, -7px, 0)' },
        },
        'float-reverse': {
          '0%, 100%': { transform: 'translate3d(0, -6px, 0)' },
          '50%': { transform: 'translate3d(0, 6px, 0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.3s cubic-bezier(0.16, 1, 0.3, 1) both',
        'slide-down': 'slide-down 0.16s cubic-bezier(0.16, 1, 0.3, 1) both',
        'float-slow': 'float-slow 7.2s ease-in-out infinite',
        'float-medium': 'float-medium 5.8s ease-in-out infinite',
        'float-reverse': 'float-reverse 8.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
