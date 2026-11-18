import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Port 5173 is the origin the backend trusts by default (TRUSTED_ORIGINS in its .env.example).
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
});
