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
const initial = state();
initial.roster.mercs[2]!.skills.Lore = { star: 3, level: 3, xp: 0 }; // explicit Scribe fixture for the home-work art
writeFileSync(save, JSON.stringify(initial));
writeFileSync(new URL('board.json', raw), JSON.stringify(initial));
choose({ t: 'selectQuest' });
choose({ t: 'fillSquad' });
choose({ t: 'confirmPlan' });
choose({ t: 'build', building: 'Library' });
choose({ t: 'open', screen: 'building', id: 'Work Yard' });
choose({ t: 'assign', building: 'Work Yard', job: 0, unit: initial.roster.mercs[1]!.id });
cli('do', 'back');
choose({ t: 'open', screen: 'building', id: 'Library' });
choose({ t: 'assign', building: 'Library', job: 0, unit: initial.roster.mercs[2]!.id });
cli('do', 'back');
writeFileSync(new URL('base.json', raw), JSON.stringify(state()));
cli('do', 'end');
writeFileSync(new URL('run.json', raw), JSON.stringify(state()));
cli('do', 'goall');
writeFileSync(new URL('reward.json', raw), JSON.stringify(state()));
cli('do', 'next');
assert(cli('show').includes('report'));
assert(state().report!.work.length >= 2);
writeFileSync(new URL('report.json', raw), JSON.stringify(state()));
writeFileSync(new URL('cli.txt', raw), logs.join('\n'));
console.log('Actual CLI: picked quest, assigned Work Yard/Scribe, completed run and report; desktop art fixtures generated with AI off.');
