export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        panel: '#0c1320',
        panelSoft: '#111b2d',
        line: '#233247',
        cyanGlow: '#38bdf8',
        greenGlow: '#36f0a2',
        run: '#ff8a2a',
      },
      boxShadow: {
        node: '0 18px 48px rgba(0, 0, 0, 0.35)',
        selected: '0 0 0 1px rgba(56, 189, 248, 0.95), 0 0 32px rgba(56, 189, 248, 0.26)',
        menu: '0 24px 70px rgba(0, 0, 0, 0.45)',
      },
    },
  },
  plugins: [],
};
