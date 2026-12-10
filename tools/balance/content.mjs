// The game's real content (goods, recipes, buildings, every tree node, today's params), read from the ENGINE itself through
// tools/balance/tree-dump.mts (tsx), so a re-run on a changed tree covers its new entries. Cached by the sources' mtimes.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(here, '../..');
export const V5 = process.env.BAL_V5 ? resolve(process.env.BAL_V5) : join(ROOT, 'v5'); // BAL_V5: derive against another checkout's v5 (read-only)

// twoT1: the merc needs' two T1 items a need (D-1103 point 1349), in the engine since point 1356 (the paper's old one-item branches stay readable behind it)
export function loadContent(opts = {}) { return { ...loadEngineContent(opts), twoT1: true }; }
/** the engine's own content (v5's data) */
export function loadEngineContent({ fresh = false } = {}) {
  const dirs = ['src/engine', 'src/engine/data', 'src/engine/base', 'src/engine/events'].map(d => join(V5, d)); // D-1129: the events' rows
  const stamp = dirs.flatMap(d => readdirSync(d).filter(f => /\.(ts|json)$/.test(f)).map(f => statSync(join(d, f)).mtimeMs)).reduce((a, x) => Math.max(a, x), statSync(join(here, 'tree-dump.mts')).mtimeMs);
  const dir = join(tmpdir(), 'airaider-balance'), file = join(dir, `content-${Buffer.from(V5).toString('hex').slice(-32)}.json`);
  if (!fresh && existsSync(file)) { const c = JSON.parse(readFileSync(file, 'utf8')); if (c.stamp === stamp) return c.data; }
  const r = spawnSync(join(V5, 'node_modules/.bin/tsx'), [join(here, 'tree-dump.mts')], { cwd: V5, env: { ...process.env, BAL_V5: V5 }, encoding: 'utf8', maxBuffer: 64e6 });
  if (r.status !== 0) throw new Error(`tree-dump failed: ${r.stderr || r.error}`);
  const data = JSON.parse(r.stdout);
  mkdirSync(dir, { recursive: true });
  writeFileSync(file, JSON.stringify({ stamp, data }));
  return data;
}
