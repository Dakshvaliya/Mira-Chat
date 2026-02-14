/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive) / <alpha-value>)",
          foreground: "hsl(var(--destructive-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
        // Mira Custom Colors
        void: {
          DEFAULT: '#050505',
          light: '#0A0A0A',
        },
        indigo: {
          electric: '#6366F1',
          glow: 'rgba(99, 102, 241, 0.15)',
          subtle: 'rgba(99, 102, 241, 0.10)',
        },
        gold: {
          premium: '#F59E0B',
          glow: 'rgba(245, 158, 11, 0.12)',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        tight: ['var(--font-inter-tight)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains)', 'monospace'],
      },
      fontSize: {
        brand: ['72px', { lineHeight: '1', letterSpacing: '-0.06em', fontWeight: '900' }],
        h1: ['32px', { lineHeight: '1.2', letterSpacing: '-0.04em', fontWeight: '700' }],
        h2: ['24px', { lineHeight: '1.3', letterSpacing: '-0.03em', fontWeight: '600' }],
        body: ['18px', { lineHeight: '1.8', fontWeight: '400' }],
        code: ['15px', { lineHeight: '1.7', letterSpacing: '0.02em', fontWeight: '400' }],
        meta: ['12px', { lineHeight: '1', letterSpacing: '0.1em', fontWeight: '500' }],
        small: ['14px', { lineHeight: '1.6', fontWeight: '400' }],
      },
      borderRadius: {
        xl: "calc(var(--radius) + 4px)",
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xs: "calc(var(--radius) - 6px)",
        glass: '24px',
        pill: '999px',
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        heavy: '0 25px 50px rgba(0,0,0,0.6)',
        'glow-indigo': '0 0 30px rgba(99,102,241,0.15)',
        'glow-red': '0 0 20px rgba(239,68,68,0.1)',
        'glow-emerald': '0 0 20px rgba(16,185,129,0.1)',
        'glow-amber': '0 0 20px rgba(245,158,11,0.1)',
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "caret-blink": {
          "0%,70%,100%": { opacity: "1" },
          "20%,50%": { opacity: "0" },
        },
        "gradient-shift": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        "pulse-indigo": {
          "0%, 100%": { boxShadow: "0 0 0 1px rgba(99,102,241,0.1)" },
          "50%": { boxShadow: "0 0 0 1px rgba(99,102,241,0.4)" },
        },
        "pulse-amber": {
          "0%, 100%": { boxShadow: "0 0 0 1px rgba(245,158,11,0.1)" },
          "50%": { boxShadow: "0 0 0 1px rgba(245,158,11,0.4)" },
        },
        "typing-cursor": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "caret-blink": "caret-blink 1.25s ease-out infinite",
        "gradient-shift": "gradient-shift 8s ease infinite",
        "pulse-indigo": "pulse-indigo 2s ease-in-out infinite",
        "pulse-amber": "pulse-amber 2s ease-in-out infinite",
        "typing-cursor": "typing-cursor 1s step-end infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
