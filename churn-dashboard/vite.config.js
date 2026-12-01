import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base must match your GitHub repo name, e.g. '/churn-dashboard/'
export default defineConfig({
  plugins: [react()],
  base: '/customer-churn-analysis/',
})
