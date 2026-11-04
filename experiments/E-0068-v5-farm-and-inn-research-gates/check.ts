import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { choices } from '../../v5/src/engine';
import type { Command, GameState } from '../../v5/src/engine';

const raw = new URL('./raw/', import.meta.url), save = new URL('cli-save.json', raw);
mkdirSync(raw, { recursive: true });
const logs: string[] = [];
const cli = (...args: string[]) => {
  const out = execFileSync('npm', ['run', '-s', 'cli', '--', ...args, '--save', fileURLToPath(save), '--ai', 'off'], {
    cwd: fileURLToPath(new URL('../../v5/', import.meta.url)), encoding: 'utf8',
    env: { ...process.env, TSX_TSCONFIG_PATH: fileURLToPath(new URL('../../v5/tsconfig.json', import.meta.url)) },
  });
  assert(!out.includes('! ERROR') && !out.includes('! No choice'), out);
  logs.push(out); return out;
};
const state = (): GameState => JSON.parse(readFileSync(save, 'utf8'));
const choose = (wanted: Partial<Command>) => {
  const c = choices(state()).find(c => Object.entries(wanted).every(([k, v]) => (c.cmd as unknown as Record<string, unknown>)[k] === v));
  assert(c, `Missing choice ${JSON.stringify(wanted)}`);
  return cli('do', c.id);
};
cli('new', '--seed', '179772');
cli('do', 'skip');
assert.deepEqual(state().stock, { wood: 6 });
for (const building of ['Farm', 'Inn']) {
  assert(!state().base.research.includes(building));
  assert(!choices(state()).some(c => c.cmd.t === 'build' && c.cmd.building === building));
}
writeFileSync(new URL('opening.json', raw), JSON.stringify(state()));
choose({ t: 'build', building: 'Library' });
const funded = state(); funded.gold = 1000; funded.stock.wood = 100;
writeFileSync(save, JSON.stringify(funded));
choose({ t: 'open', screen: 'research' });
writeFileSync(new URL('research.json', raw), JSON.stringify(state()));
for (const building of ['Farm', 'Inn']) {
  assert(!choices(state()).some(c => c.cmd.t === 'build' && c.cmd.building === building));
  choose({ t: 'research', building });
  choose({ t: 'build', building });
  assert(state().base.buildings[building]);
}
assert.equal(state().base.buildings.Inn!.jobs[0]!.slots, 1);
writeFileSync(new URL('cli.txt', raw), logs.join('\n'));
console.log('Actual CLI: start with 6 wood; build Library, research Farm/Inn, then build them; T1 Recruiter slot included.');
