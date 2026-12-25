import { planAssets } from './scripts/planAssets'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react(), planAssets()],
  base: './',
  build: {
    license: { fileName: 'licenses.md' },
    rollupOptions: {
      output: {
        manualChunks: {
          'vastu-data': ['./src/data/site.ts', './src/data/industry.ts'],
          tesseract: ['tesseract.js'],
          astronomy: ['astronomy-engine'],
          temporal: ['@js-temporal/polyfill'],
        },
      },
    },
  },
})
