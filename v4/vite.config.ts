import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  root: 'src/web',
  publicDir: '../../public',
  plugins: [react()],
  server: { port: 5174, proxy: { '/ai/': 'http://127.0.0.1:3211' } }, // step 4: the AI proxy (server/main.ts); '/ai/', not '/ai', or page modules named ai-* go to the proxy
  build: { outDir: '../../dist', emptyOutDir: true },
});
