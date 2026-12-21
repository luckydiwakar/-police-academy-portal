import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  css: {
    // Provide inline PostCSS config so Vite does not walk parent directories looking for one.
    postcss: {},
  },
})
