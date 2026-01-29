import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
  ],
  server: {
    proxy: {
      '/api/sankhya': {
        target: 'https://api.sandbox.sankhya.com.br', // mudar para produção
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/sankhya/, ''),
      },
      '/api/other': {
        target: 'https://zaqueu-teste.sankhyacloud.com.br/sitezaqueu/',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/other/, ''),
      },
    },
  },
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },
})
