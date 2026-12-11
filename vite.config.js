import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Mientras no haya gateway, el proxy reparte las peticiones entre los servicios del backend.
    // El orden importa: la regla más específica va primero.
    proxy: {
      '/api/v1/auth': 'http://localhost:8081', // identidad
      '/api/v1': 'http://localhost:8082', // finanzas
    },
  },
})
