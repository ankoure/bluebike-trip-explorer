import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { luma } from '@luma.gl/core'
import { webgl2Adapter } from '@luma.gl/webgl'

// Register WebGL adapter to ensure deck.gl uses WebGL instead of WebGPU
luma.registerAdapters([webgl2Adapter])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
