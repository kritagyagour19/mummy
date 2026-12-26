import { planAssets } from './scripts/planAssets'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react(), planAssets()],
  base: './',
  optimizeDeps: { include: ['polygon-clipping'] },
  build: {
    license: { fileName: 'licenses.md' },
    rollupOptions: {
      output: {
        manualChunks: {
          'vastu-data': ['./src/core/coverage.ts', './src/core/plan.ts', './src/core/properties.ts'],
          tesseract: ['tesseract.js'],
          astronomy: ['astronomy-engine'],
          temporal: ['@js-temporal/polyfill'],
        },
      },
    },
  },
})
