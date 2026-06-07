import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Cambiar '/unas-jaque/' por el nombre de tu repositorio en GitHub
// Ej: si el repo se llama 'salon-jaque', poner base: '/salon-jaque/'
export default defineConfig({
  plugins: [react()],
  base: '/unas-jaque/',
})
