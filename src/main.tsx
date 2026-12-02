import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Ubuntu is the typeface of the reference invoice (Ubuntu Font Licence, free to bundle)
import '@fontsource/ubuntu/400.css'
import '@fontsource/ubuntu/700.css'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
