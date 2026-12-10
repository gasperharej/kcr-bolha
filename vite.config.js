import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' -> relativne poti, da stran deluje tudi na GitHub Pages
// (https://<uporabnik>.github.io/kcr-bolha/) brez dodatnih nastavitev.
export default defineConfig({
  plugins: [react()],
  base: './',
});
