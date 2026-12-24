import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    license: { fileName: 'licenses.md' },
    rollupOptions: {
      output: { manualChunks: { astronomy: ['astronomy-engine'], temporal: ['@js-temporal/polyfill'] } },
    },
  },
})
