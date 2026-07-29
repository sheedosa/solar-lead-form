import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // GitHub Pages serves this repo from a subpath. Override with BASE_PATH=/ when
  // hosting at a domain root.
  base: process.env.BASE_PATH ?? '/solar-lead-form/',
  server: {
    // Honour PORT when the host environment assigns one.
    port: process.env.PORT ? Number(process.env.PORT) : 5173,
  },
});
