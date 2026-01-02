import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.scss'
import AppRouter from './app/router/app-router'
import { preventBrowserPanZoom } from './lib/utils/prevent-browser-zoom'

preventBrowserPanZoom()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppRouter />
  </StrictMode>,
)
