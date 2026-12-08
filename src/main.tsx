import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import App from '@/App'
import { GlassStyles } from '@/components/liquid-glass'
import { I18nProvider } from '@/i18n'

import '@/index.css'

const container = document.getElementById('root')
if (!container) throw new Error('Missing #root')

createRoot(container).render(
  // No StrictMode: A-Frame and MindAR own the DOM and the camera, and a double mount would open it twice.
  <I18nProvider>
    <BrowserRouter>
      <GlassStyles />
      <App />
    </BrowserRouter>
  </I18nProvider>,
)
