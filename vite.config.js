import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' makes the built assets use relative paths, so the app works
// from any sub-path — including GitHub Pages project sites
// (https://<user>.github.io/<repo>/) — without a white screen.
export default defineConfig({
  base: './',
  plugins: [react()]
});
