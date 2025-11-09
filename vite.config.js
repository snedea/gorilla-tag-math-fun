import { defineConfig } from 'vite';

export default defineConfig({
  // Base path for deployment (adjust for GitHub Pages if needed)
  base: '/',

  // Development server configuration
  server: {
    port: 5173,
    host: true,  // Expose to network for mobile testing
    cors: true,
    headers: {
      'Cross-Origin-Embedder-Policy': 'require-corp',
      'Cross-Origin-Opener-Policy': 'same-origin'
    },
    open: true  // Auto-open browser
  },

  // Build optimizations
  build: {
    target: 'es2015',
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: true,

    // Chunk size warnings
    chunkSizeWarningLimit: 1000,

    // Rollup options for code splitting
    rollupOptions: {
      output: {
        manualChunks: {
          'three': ['three'],
          'rapier': ['@dimforge/rapier3d-compat'],
          'howler': ['howler'],
          'tween': ['@tweenjs/tween.js']
        },
        // Asset file naming
        assetFileNames: (assetInfo) => {
          const info = assetInfo.name.split('.');
          const ext = info[info.length - 1];
          if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(ext)) {
            return `assets/images/[name]-[hash][extname]`;
          } else if (/woff2?|ttf|otf|eot/i.test(ext)) {
            return `assets/fonts/[name]-[hash][extname]`;
          } else if (/mp3|wav|ogg|m4a/i.test(ext)) {
            return `assets/sounds/[name]-[hash][extname]`;
          } else if (/glb|gltf/i.test(ext)) {
            return `assets/models/[name]-[hash][extname]`;
          }
          return `assets/[name]-[hash][extname]`;
        },
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js'
      }
    },

    // Minification
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,  // Remove console.log in production
        drop_debugger: true
      }
    }
  },

  // Optimize dependencies
  optimizeDeps: {
    include: [
      'three',
      '@dimforge/rapier3d-compat',
      'howler',
      '@tweenjs/tween.js'
    ]
  },

  // Preview server configuration
  preview: {
    port: 4173,
    host: true,
    open: true
  }
});
