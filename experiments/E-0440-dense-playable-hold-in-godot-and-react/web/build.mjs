// E-0440 web mock: bundles src/ into dist/ with the esbuild, React and PixiJS that E-0438
// already installed (no npm install here). Assets and the fixture are served at runtime by
// the Electron main process from ../raw/assets and ../fixture.json, so dist/ is code only.
import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const modules = resolve(process.env.E0438_MODULES || join(here, '../../E-0438-v6-ubuntu-engine-comparison/web/node_modules'));
const { build } = await import(pathToFileURL(join(modules, 'esbuild/lib/main.js')).href);
const dist = join(here, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
await build({
  entryPoints: [join(here, 'src/main.jsx')],
  outfile: join(dist, 'app.js'),
  bundle: true, format: 'iife', platform: 'browser', target: 'chrome136',
  jsx: 'automatic', minify: true, sourcemap: true, legalComments: 'none',
  nodePaths: [modules],
  define: { 'process.env.NODE_ENV': '"production"' },
  logLevel: 'warning',
});
cpSync(join(here, 'static'), dist, { recursive: true });
console.log('built', join(dist, 'app.js'));
