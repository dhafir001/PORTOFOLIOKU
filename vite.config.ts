import { defineConfig,loadEnv } from 'vite'
import { portfolioSeo } from './scripts/seo'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

export default defineConfig(({mode})=>({
  base: './',
  plugins: [react(),tailwind(),portfolioSeo(
    loadEnv(mode,'.','SITE_').SITE_URL || (mode==='production'?'https://mdhafirhawari.my.id/':undefined)
  )],
  build: { rollupOptions: { output: { manualChunks(id) {
    if (id.includes('node_modules/three/')) return 'three'
  } } } }
}))
