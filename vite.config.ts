import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Default base targets the GitHub Pages project path. Firebase Hosting is
// served from the domain root, so `npm run build:firebase` overrides it
// with `--base=/` (see package.json). VITE_BASE_PATH can override either.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    base: env.VITE_BASE_PATH || '/viry.coaching/',
    plugins: [react(), tailwindcss()],
  };
});
