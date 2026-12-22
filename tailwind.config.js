module.exports = {
  content: ['./public/index.html', './src/**/*.js'],
  theme: {
    extend: {
      colors: {
        'pantone-137': '#F5A623',
        'cool-gray-1': '#D9D9D6',
        'cool-gray-11': '#53565A',
        ink: '#0E0F11',
        ink2: '#15171A',
        paper: '#ECEAE4',
        'amber-volt': '#F39200',
        'amber-deep': '#C26F00',
        'yellow-volt': '#FFDE00',
      },
      fontFamily: {
        display: ['Archivo', 'Inter Tight', 'sans-serif'],
        sans: ['Inter Tight', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
