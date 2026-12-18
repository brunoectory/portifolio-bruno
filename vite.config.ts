import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// VITE_BASE=/portifolio-bruno/ no GitHub Pages (subpasta);
// '/' em domínio próprio ou VPS.
export default defineConfig(({ mode }) => ({
  base: loadEnv(mode, '.', '').VITE_BASE ?? '/',
  plugins: [react(), tailwindcss()],
}))
