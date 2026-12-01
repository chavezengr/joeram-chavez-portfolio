import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Served from https://chavezengr.github.io/joeram-chavez-portfolio/
// Two pages: the portfolio (index.html) and the Ask AI chat (chat/index.html).
export default defineConfig({
  base: '/joeram-chavez-portfolio/',
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        chat: resolve(__dirname, 'chat/index.html'),
      },
    },
  },
})
