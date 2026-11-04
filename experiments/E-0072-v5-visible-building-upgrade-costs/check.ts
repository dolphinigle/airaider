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
choose({ t: 'build', building: 'Library' });
const rich = state(); rich.gold = 100000; rich.stock.wood = 1000; rich.stock.planks = 1000; rich.stock.stone = 1000; rich.base.prestige.held = 1000;
writeFileSync(save, JSON.stringify(rich));
choose({ t: 'open', screen: 'building', id: 'Library' });
choose({ t: 'buy', building: 'Library', node: 'eff' });
const shown = cli('show');
assert(/Effectiveness.*OWNED.*cost ◆/.test(shown));
assert(/Tier 3.*next ◆/.test(shown));
writeFileSync(new URL('building.json', raw), JSON.stringify(state()));
choose({ t: 'buy', building: 'Library', node: 't2' });
choose({ t: 'buy', building: 'Library', node: 't3' });
choose({ t: 'buy', building: 'Library', node: 'slot0' });
assert(/Scribe slot.*OWNED.*cost ◆/.test(cli('show')));
writeFileSync(new URL('maxed.json', raw), JSON.stringify(state()));
writeFileSync(new URL('cli.txt', raw), logs.join('\n'));
console.log('Actual CLI: owned/maxed upgrades retain costs; available and locked upgrades show next costs; final purchased slot cost shown.');
