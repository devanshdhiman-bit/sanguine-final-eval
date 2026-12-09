import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Standard Vite + React setup. `base: '/'` works on Vercel and Netlify.
// Use `vite build --base=/repo-name/` if you ever host on GitHub Pages.
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Put React + the router in their own long-cached chunk.
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
});
