import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  base: './', // Keep built assets under the GitHub Pages project path.
  plugins: [
    react(),
    tailwindcss(), // Tailwind CSS v4 via the official Vite plugin
  ],
})
