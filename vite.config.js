import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // In development, every /api/... call is forwarded to the Express server.
    // So React can use the short URL "/api/requests" and we avoid CORS problems.
    proxy: { '/api': 'http://localhost:5000' },
  },
});
