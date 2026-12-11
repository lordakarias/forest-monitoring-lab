import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' makes every path relative, so the built site works on GitHub Pages
// (https://<user>.github.io/<repo>/) and when opened from any folder.
export default defineConfig({
  base: './',
  plugins: [react()],
});
