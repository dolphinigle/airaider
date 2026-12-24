import { existsSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, searchForWorkspaceRoot } from 'vite';
import react from '@vitejs/plugin-react';
import catalog from '../v6/tools/merc-looks/installed.json';

const sharedLooks = Object.values(catalog as Record<string, { base: string; canvas: string }>)
  .filter(({ base, canvas }) => canvas === 'v3' &&
    existsSync(fileURLToPath(new URL(`./public/${base}.spec.json`, import.meta.url))) &&
    existsSync(fileURLToPath(new URL(`./public/${base}-splash.webp`, import.meta.url))) &&
    existsSync(fileURLToPath(new URL(`./public/${base}-idle.webp`, import.meta.url))))
  .map(({ base }) => base);

// The soundtrack lives outside the v5 root. Watch the directory so a git pull that
// replaces the catalog or adds tracks invalidates Vite's JSON and asset modules.
const musicDir = fileURLToPath(new URL('../v6/apps/game/music', import.meta.url));
// Game media folders are links into the assets clone ~/airaider/assets (tools/assets.txt); Vite serves a file by its real path, so allow it.
// ~/airaider is itself a link since the move to the SSD (/mnt/work/airaider), so take the folder's real path.
const assetsLink = join(homedir(), 'airaider', 'assets'), assetsDir = existsSync(assetsLink) ? realpathSync(assetsLink) : assetsLink;

// v5 ports: GUI 5175, AI proxy 3212 (v4 keeps 5174 / 3211; ad-hoc test servers use 5199).
export default defineConfig({
  root: '.',
  plugins: [react(), {
    name: 'watch-game-music',
    configureServer(server) { server.watcher.add(musicDir); },
  }],
  define: { __AIRAIDER_MERC_LOOKS__: JSON.stringify(sharedLooks) },
  server: { fs: { allow: [searchForWorkspaceRoot(process.cwd()), musicDir, assetsDir, fileURLToPath(new URL('../v6/tools/merc-looks', import.meta.url))] }, port: 5175, strictPort: true, proxy: { '/ai/': `http://127.0.0.1:${process.env.AI_PROXY_PORT ?? 3212}` } }, // '/ai/', not '/ai', or page modules named ai-* go to the proxy
  build: { outDir: 'dist', emptyOutDir: true },
});
