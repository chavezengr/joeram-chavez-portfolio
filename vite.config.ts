import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Served from https://chavezengr.github.io/joeram-chavez-portfolio/
// Three pages: the portfolio (index.html), the Ask AI chat (chat/index.html) and the
// content editor (admin/index.html, with its settings in public/admin/config.yml).
export default defineConfig({
  base: '/joeram-chavez-portfolio/',
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        chat: resolve(__dirname, 'chat/index.html'),
        admin: resolve(__dirname, 'admin/index.html'),
      },
    },
  },
})
