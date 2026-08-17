import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// ponytail: base "/tembak_nada/" untuk fase subpath GitHub Pages.
// Saat custom domain aktif (tembaknada.damarpradiptojati.my.id), ganti jadi "/".
export default defineConfig({
  base: '/tembak_nada/',
  plugins: [react(), tailwindcss()],
})