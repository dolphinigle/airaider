import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { GameState } from '../../v5/src/engine';
import { makeBuilding } from '../../v5/src/engine/base';
import { JOBS } from '../../v5/src/engine/data';

const raw = new URL('./raw/', import.meta.url), save = new URL('cli-save.json', raw);
mkdirSync(raw, { recursive: true });
const logs: string[] = [];
const cli = (...args: string[]) => {
  const out = execFileSync('npm', ['run', '-s', 'cli', '--', ...args, '--save', fileURLToPath(save), '--ai', 'off'], {
    cwd: fileURLToPath(new URL('../../v5/', import.meta.url)), encoding: 'utf8',
    env: { ...process.env, TSX_TSCONFIG_PATH: fileURLToPath(new URL('../../v5/tsconfig.json', import.meta.url)) },
  });
  logs.push(out); return out;
};
const state = (): GameState => JSON.parse(readFileSync(save, 'utf8'));
cli('new', '--seed', '179772');
cli('do', 'skip');
// A named offline fixture, so the preview exercises simultaneous wood gains and recipe usage.
const s = state();
s.stock = { wood: 10, vegetables: 10 };
['Work Yard', 'Workshop', 'Library'].forEach((name, i) => {
  const b = s.base.buildings[name] ??= makeBuilding(name, i + 3), m = s.roster.mercs[i]!;
  const skill = JOBS[name]![0]!.skill;
  m.skills[skill as keyof typeof m.skills] = { star: 3, level: 3, xp: 0 };
  m.moraleLevel = 20;
  m.attrs = { STR: 10, DEX: 10, CON: 10, INT: 10, CHA: 10 };
  m.traits = m.traits.filter(t => t.kind === 'race' || t.kind === 'gender');
  b.jobs[0]!.workers = [m.id];
});
s.base.flows.wood = { made: 999, used: 888 };
writeFileSync(save, JSON.stringify(s));
writeFileSync(new URL('base.json', raw), JSON.stringify(s));
assert(!cli('show').includes('Expected this week'));
const stock = cli('show', 'stock');
assert(stock.includes('Expected this week'));
assert(stock.includes('wood: 10 · made 1 · used 1 · net 0 · after 10'));
assert(!stock.includes('made 999'));
assert(stock.includes('Prestige held 9 → 35 (+26)'));
assert(stock.includes('Gold 60 → 54 (wages −6)'));
writeFileSync(new URL('cli.txt', raw), logs.join('\n'));
console.log('Actual CLI: Base forecast removed; existing Stock rows show current made/use/net/after and Prestige/wages, not historical flows.');
