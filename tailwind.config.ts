import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { ink: '#050b0d', 'ink-soft':'#0a1a1c', 'gallery':'#1e1e1e', 'preloader':'#1e1e1e', 'offwhite':'#f5f5ef', teal:'#19c6bf', 'teal-smoke':'#0fb5b0', 'teal-bright':'#18c7c0', mauve:'#c77b95' },
    fontFamily: { display: ['DM Serif Display', 'serif'], body: ['DM Serif Display', 'serif'] },
    letterSpacing: { display: '-0.055em', nav:'0.08em' },
    borderRadius: { tile:'30px' },
    zIndex: { preloader:'9999', curtain:'9998', menu:'1000' },
    backgroundImage: { hero:'radial-gradient(ellipse at 64% 5%, rgba(15,181,176,.45), transparent 37%), radial-gradient(ellipse at 74% 92%, rgba(199,123,149,.25), transparent 34%), linear-gradient(140deg,#050b0d,#0a1a1c 70%,#050b0d)' }
  } }, plugins: []
};
export default config;
