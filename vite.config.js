import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// CI (.github/workflows/ci-cd.yml) serves the built app with `vite preview` on https://localhost:4173,
// using a self-signed certificate, because the deployed backend trusts only https origins. Without
// these two variables the preview runs on plain http, as before.
const { PREVIEW_HTTPS_KEY: httpsKey, PREVIEW_HTTPS_CERT: httpsCert } = process.env;

// Port 5173 is the origin the backend trusts by default (TRUSTED_ORIGINS in its .env.example).
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
  preview: {
    port: 4173,
    strictPort: true,
    ...(httpsKey && httpsCert && { https: { key: readFileSync(httpsKey), cert: readFileSync(httpsCert) } }),
  },
});
