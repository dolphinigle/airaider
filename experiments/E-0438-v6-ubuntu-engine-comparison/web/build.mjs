// Bundles src/ into dist/ (JS + CSS + HTML). Assets are served from ../raw/assets (or
// TRIAL_ASSETS) by the Electron main process, so dist/ stays code only.
import { build } from 'esbuild';
import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
await build({
  entryPoints: [join(here, 'src/main.jsx')],
  outfile: join(dist, 'app.js'),
  bundle: true, format: 'iife', platform: 'browser', target: 'chrome136',
  jsx: 'automatic', minify: true, sourcemap: true, legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'info',
});
cpSync(join(here, 'static'), dist, { recursive: true });
