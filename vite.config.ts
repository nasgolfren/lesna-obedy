/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves the site at https://nasgolfren.github.io/lesna-obedy/
  base: '/lesna-obedy/',
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
  },
})
