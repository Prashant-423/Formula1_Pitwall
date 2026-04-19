// =============================================================================
// PITWALL — Vite Configuration
// =============================================================================
// Configures the React/Vite dev server.
//
// KEY SETTINGS:
//   - Dev server runs on http://localhost:5173
//   - API calls to /api/* are proxied to the FastAPI backend at localhost:8000
//     (this means in React code you write: fetch('/api/laps') — not the full URL)
//   - WebSocket connections to /ws/* are also proxied
//
// BUILT IN: Week 1, Day 1
// =============================================================================

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/ws': {
        target: 'ws://localhost:8000',
        ws: true,
      },
    },
  },
})
