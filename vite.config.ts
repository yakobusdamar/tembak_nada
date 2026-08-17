import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// ponytail: base "/" karena situs dilayani di custom domain tembaknada.damarpradiptojati.my.id.
export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss()],
})