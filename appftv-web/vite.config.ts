import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // No modo API, evita erro de CORS entre o front (5173) e o servidor (4000).
    proxy: { '/graphql': 'http://localhost:4000' },
  },
});
