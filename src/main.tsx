import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/source-serif-4'
import '@fontsource-variable/noto-sans-devanagari'
import './presentation/app.css'
import './presentation/details.css'
import './presentation/print.css'
import './presentation/predictions.css'
import './presentation/vastu.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
