// The game's real content (goods, recipes, buildings, every tree node, today's params), read from the ENGINE itself through
// tools/balance/tree-dump.ts (tsx), so a re-run on a changed tree covers its new entries. Cached by the sources' mtimes.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(here, '../..');
export const V5 = join(ROOT, 'v5');

export function loadContent({ fresh = false } = {}) {
  const dirs = ['src/engine', 'src/engine/data', 'src/engine/base'].map(d => join(V5, d));
  const stamp = dirs.flatMap(d => readdirSync(d).filter(f => /\.(ts|json)$/.test(f)).map(f => statSync(join(d, f)).mtimeMs)).reduce((a, x) => Math.max(a, x), statSync(join(here, 'tree-dump.ts')).mtimeMs);
  const dir = join(tmpdir(), 'airaider-balance'), file = join(dir, `content-${Buffer.from(ROOT).toString('hex').slice(-24)}.json`);
  if (!fresh && existsSync(file)) { const c = JSON.parse(readFileSync(file, 'utf8')); if (c.stamp === stamp) return c.data; }
  const r = spawnSync(join(V5, 'node_modules/.bin/tsx'), [join(here, 'tree-dump.ts')], { cwd: V5, encoding: 'utf8', maxBuffer: 64e6 });
  if (r.status !== 0) throw new Error(`tree-dump failed: ${r.stderr || r.error}`);
  const data = JSON.parse(r.stdout);
  mkdirSync(dir, { recursive: true });
  writeFileSync(file, JSON.stringify({ stamp, data }));
  return data;
}
