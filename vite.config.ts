import { defineConfig } from 'vite'

// The site lives at the root of mustafanabil.app.
// Set SITE_BASE=/website/ to host it under a GitHub Pages project address instead.
export default defineConfig(({ isSsrBuild }) => ({
  base: process.env.SITE_BASE ?? '/',
  publicDir: isSsrBuild ? false : 'public',
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900,
  },
}))
