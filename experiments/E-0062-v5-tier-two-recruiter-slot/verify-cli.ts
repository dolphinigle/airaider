import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { choices } from '../../v5/src/engine';
import type { Command, GameState } from '../../v5/src/engine';

const raw = new URL('./raw/', import.meta.url), save = new URL('cli-save.json', raw);
mkdirSync(raw, { recursive: true });
const game = fileURLToPath(new URL('../../v5/', import.meta.url));
const logs: string[] = [];
const cli = (...args: string[]) => {
  const out = execFileSync('npm', ['run', '-s', 'cli', '--', ...args, '--save', fileURLToPath(save), '--ai', 'off'], { cwd: game, encoding: 'utf8' });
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
const funded = state(); funded.gold = 10_000;
funded.stock.wood = 1_000; funded.stock.planks = 1_000;
writeFileSync(save, JSON.stringify(funded)); // explicit offline fixture resources; actions still use the real CLI
choose({ t: 'build', building: 'Library' });
cli('do', 'b5');
const t1 = state();
assert.equal(t1.base.buildings.Inn!.jobs[0]!.slots, 0);
assert(!choices(t1).some(c => c.cmd.t === 'assign' && c.cmd.building === 'Inn'));
assert(!choices(t1).some(c => c.cmd.t === 'buy' && c.cmd.node === 'slot0'));
assert(logs.at(-1)!.includes('slot 1 at T2'));
writeFileSync(new URL('inn-t1.json', raw), JSON.stringify(t1));
choose({ t: 'buy', building: 'Inn', node: 't2' });
assert.equal(state().base.buildings.Inn!.jobs[0]!.slots, 0);
choose({ t: 'buy', building: 'Inn', node: 'slot0' });
choose({ t: 'assign', building: 'Inn', job: 0 });
writeFileSync(new URL('inn-t2.json', raw), JSON.stringify(state()));
cli('do', 'back');
cli('do', 'end');
cli('do', 'next');
assert.equal(state().roster.tickets.filter(t => t.from === 'inn').length, 1);
writeFileSync(new URL('cli.txt', raw), logs.join('\n'));
unlinkSync(save);
console.log('Actual CLI: T1 closed; buy T2, buy Recruiter slot, assign, end week → one Inn Stranger.');
