import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    // Ensure esbuild minification (default, but explicit for clarity)
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: {
          // Split animation libs into separate chunks — loaded after critical content
          'vendor-gsap': ['gsap'],
          'vendor-framer': ['framer-motion'],
          // React core in its own chunk for long-term caching
          'vendor-react': ['react', 'react-dom'],
        },
      },
    },
  },
});
