import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
// import App from './App.tsx'
import DataExplorerApp from './data_explorer.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DataExplorerApp />
  </StrictMode>,
)
