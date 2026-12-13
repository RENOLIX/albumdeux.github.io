import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import '@fontsource-variable/archivo/wdth.css'
import './styles.css'
import App from './App.jsx'
import { CartProvider } from './store/cart.jsx'
import { CatalogProvider } from './store/catalog.jsx'

if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <CatalogProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </CatalogProvider>
    </HashRouter>
  </StrictMode>,
)
