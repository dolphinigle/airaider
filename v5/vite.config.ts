import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// v5 ports: GUI 5175, AI proxy 3212 (v4 keeps 5174 / 3211; ad-hoc test servers use 5199).
export default defineConfig({
  root: '.',
  plugins: [react()],
  server: { port: 5175, strictPort: true, proxy: { '/ai/': `http://127.0.0.1:${process.env.AI_PROXY_PORT ?? 3212}` } }, // '/ai/', not '/ai', or page modules named ai-* go to the proxy
  build: { outDir: 'dist', emptyOutDir: true },
});
