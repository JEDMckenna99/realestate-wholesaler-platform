/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        rei: {
          // Primary Gold Palette
          gold: '#D4AF37',
          'gold-light': '#F4E4BC',
          'gold-dark': '#B8860B',
          'gold-50': '#FEFBF3',
          'gold-100': '#FDF6E3',
          'gold-200': '#F9E8B8',
          'gold-300': '#F4D98D',
          'gold-400': '#EFCA62',
          'gold-500': '#D4AF37',
          'gold-600': '#B8960F',
          'gold-700': '#9C7D0A',
          'gold-800': '#806407',
          'gold-900': '#644B05',
          
          // Black Palette
          black: '#1A1A1A',
          'black-light': '#2D2D2D',
          'black-50': '#F8F8F8',
          'black-100': '#E5E5E5',
          'black-200': '#CCCCCC',
          'black-300': '#B3B3B3',
          'black-400': '#999999',
          'black-500': '#808080',
          'black-600': '#666666',
          'black-700': '#4D4D4D',
          'black-800': '#333333',
          'black-900': '#1A1A1A',
          
          // Supporting Colors
          white: '#FFFFFF',
          'off-white': '#FAFAFA',
          'text-gray': '#4A4A4A',
          'border-gray': '#E5E5E5',
          
          // Status Colors
          success: '#10B981',
          warning: '#F59E0B',
          error: '#EF4444',
          info: '#3B82F6',
        }
      },
      fontFamily: {
        primary: ['Inter', 'system-ui', 'sans-serif'],
        elegant: ['Playfair Display', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 2px 8px rgba(0, 0, 0, 0.1)',
        'card-hover': '0 4px 16px rgba(0, 0, 0, 0.15)',
        'gold': '0 4px 16px rgba(212, 175, 55, 0.25)',
        'gold-lg': '0 8px 32px rgba(212, 175, 55, 0.3)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
}